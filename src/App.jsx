import { useMemo, useState } from "react";
import { products as initialProducts, categories } from "./assets/data";
import {
  Cable,
  Headphones,
  Laptop,
  Mouse,
  Settings,
  ShoppingCart,
  TabletSmartphone,
} from "lucide-react";
import "./App.css";

function CategoryIcon({ category, size = 20 }) {
  const props = { size, strokeWidth: 2 };

  switch (category?.icon) {
    case "mouse":
      return <Mouse {...props} />;
    case "laptop":
      return <Laptop {...props} />;
    case "tablet-smartphone":
      return <TabletSmartphone {...props} />;
    case "headphones":
      return <Headphones {...props} />;
    case "cable":
      return <Cable {...props} />;
    default:
      return <Settings {...props} />;
  }
}

const money = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export default function App() {
  const [productList, setProductList] = useState(() =>
    initialProducts.map((product) => ({ ...product })),
  );
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedProductId, setSelectedProductId] = useState("");
  const [amount, setAmount] = useState("");
  const [purchasedItems, setPurchasedItems] = useState([]);
  const [error, setError] = useState("");

  const filteredProducts = useMemo(() => {
    if (selectedCategory === "all") return productList;

    return productList.filter(
      (product) => product.category === Number(selectedCategory),
    );
  }, [productList, selectedCategory]);

  const selectedProduct = productList.find(
    (product) => product.id === Number(selectedProductId),
  );

  const grandTotal = purchasedItems.reduce(
    (total, item) => total + item.subtotal,
    0,
  );

  function handleCategoryChange(event) {
    setSelectedCategory(event.target.value);
    setSelectedProductId("");
    setAmount("");
    setError("");
  }

  function handleProductChange(event) {
    setSelectedProductId(event.target.value);
    setAmount("");
    setError("");
  }

  function handleAmountChange(event) {
    setAmount(event.target.value);
    setError("");
  }

  function handleAddItem() {
    const purchaseAmount = Number(amount);

    if (!selectedProduct) {
      setError("Please select a product.");
      return;
    }

    if (!Number.isInteger(purchaseAmount) || purchaseAmount <= 0) {
      setError("Purchase amount must be a whole number greater than zero.");
      return;
    }

    if (purchaseAmount > selectedProduct.inventory) {
      setError(
        `Not enough inventory. Only ${selectedProduct.inventory} item(s) are available.`,
      );
      return;
    }

    const category = categories.find(
      (item) => item.id === selectedProduct.category,
    );
    const discountedPrice =
      selectedProduct.sellPrice * (1 - selectedProduct.discount / 100);

    setPurchasedItems((currentItems) => {
      const existingItem = currentItems.find(
        (item) => item.id === selectedProduct.id,
      );

      if (existingItem) {
        return currentItems.map((item) => {
          if (item.id !== selectedProduct.id) return item;

          const newAmount = item.amount + purchaseAmount;
          return {
            ...item,
            amount: newAmount,
            subtotal: discountedPrice * newAmount,
          };
        });
      }

      return [
        ...currentItems,
        {
          ...selectedProduct,
          categoryInfo: category,
          amount: purchaseAmount,
          discountedPrice,
          subtotal: discountedPrice * purchaseAmount,
        },
      ];
    });

    setProductList((currentProducts) =>
      currentProducts.map((product) =>
        product.id === selectedProduct.id
          ? { ...product, inventory: product.inventory - purchaseAmount }
          : product,
      ),
    );

    setAmount("");
    setError("");
  }

  const addButtonDisabled =
    !selectedProduct || Number(amount) <= 0 || amount === "";

  return (
    <main className="app-shell">
      <section className="pos-card">
        <header className="page-header">
          <div>
            <p className="eyebrow">CSX4107 Midterm</p>
            <h1>Point of Sale System</h1>
            <p>Select a product, enter an amount, and add it to the purchase.</p>
          </div>
          <div className="cart-badge" aria-label="Purchased item types">
            <ShoppingCart size={24} />
            <span>{purchasedItems.length}</span>
          </div>
        </header>

        <section className="selection-panel" aria-label="Product selection">
          <div className="form-field">
            <label htmlFor="category">Category</label>
            <select
              id="category"
              value={selectedCategory}
              onChange={handleCategoryChange}
            >
              <option value="all">All</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.title}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="product">Product</label>
            <select
              id="product"
              value={selectedProductId}
              onChange={handleProductChange}
            >
              <option value="">Select a product</option>
              {filteredProducts.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.title} — Stock: {product.inventory}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="amount">Amount</label>
            <input
              id="amount"
              type="number"
              min="1"
              step="1"
              value={amount}
              onChange={handleAmountChange}
              disabled={!selectedProduct}
              placeholder="0"
            />
          </div>

          <button
            type="button"
            className="add-button"
            onClick={handleAddItem}
            disabled={addButtonDisabled}
          >
            Add Item
          </button>
        </section>

        {selectedProduct && (
          <div className="product-summary">
            <strong>{selectedProduct.title}</strong>
            <span>Price: ฿{money.format(selectedProduct.sellPrice)}</span>
            <span>Discount: {selectedProduct.discount}%</span>
            <span>Available: {selectedProduct.inventory}</span>
          </div>
        )}

        {error && <div className="error-message">{error}</div>}

        <section className="purchase-section">
          <div className="section-heading">
            <div>
              <h2>Purchase List</h2>
              <p>Repeated products are combined into one row.</p>
            </div>
          </div>

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>No.</th>
                  <th>Product ID</th>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Discount</th>
                  <th>Amount</th>
                  <th>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {purchasedItems.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="empty-state">
                      No purchased items yet.
                    </td>
                  </tr>
                ) : (
                  purchasedItems.map((item, index) => (
                    <tr key={item.id}>
                      <td>{index + 1}</td>
                      <td>{item.id}</td>
                      <td>
                        <div className="product-cell">
                          <strong>{item.title}</strong>
                          <small>
                            {item.brand} {item.model}
                          </small>
                        </div>
                      </td>
                      <td>
                        <div
                          className="category-cell"
                          title={item.categoryInfo?.title}
                        >
                          <CategoryIcon category={item.categoryInfo} />
                          <span>{item.categoryInfo?.title}</span>
                        </div>
                      </td>
                      <td>฿{money.format(item.sellPrice)}</td>
                      <td>{item.discount}%</td>
                      <td>{item.amount}</td>
                      <td className="subtotal">
                        ฿{money.format(item.subtotal)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="grand-total">
            <span>Grand Total</span>
            <strong>฿{money.format(grandTotal)}</strong>
          </div>
        </section>
      </section>
    </main>
  );
}
