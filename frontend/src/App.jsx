import React, { useState, useEffect } from "react";
import {
  Search,
  ShoppingCart,
  User,
  Heart,
  Menu,
  ArrowRight,
  Star,
  Plus,
  Minus,
  Trash2,
  X,
} from "lucide-react";
import "./App.css";

function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [adminOpen, setAdminOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null);

  const [productForm, setProductForm] = useState({
    name: "",
    category: "",
    description: "",
    price: "",
    image: "",
    stock: "",
  });

  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [orders, setOrders] = useState([]);
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [loggedInUser, setLoggedInUser] = useState(null);
  const [authName, setAuthName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  // Fetch products
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch(
          "http://localhost:5000/api/products"
        );

        if (!response.ok) {
          throw new Error("Unable to fetch products");
        }

        const data = await response.json();
        setProducts(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Add product to cart
  const addToCart = (product) => {
    setCart((prevCart) => {
      const existingProduct = prevCart.find(
        (item) => item._id === product._id
      );

      if (existingProduct) {
        return prevCart.map((item) =>
          item._id === product._id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...prevCart, { ...product, quantity: 1 }];
    });

    setCartOpen(true);
  };

  // Update quantity
  const updateQuantity = (productId, change) => {
    setCart((prevCart) =>
      prevCart
        .map((item) =>
          item._id === productId
            ? { ...item, quantity: item.quantity + change }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  // Remove product
  const removeFromCart = (productId) => {
    setCart((prevCart) =>
      prevCart.filter((item) => item._id !== productId)
    );
  };

  // Cart count
  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  // Cart total
  const cartTotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  // Categories
  const categories = [
    "All",
    ...new Set(products.map((product) => product.category)),
  ];

  // Filter products
  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(search.toLowerCase()) ||
      product.category.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      selectedCategory === "All" ||
      product.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  // Place Order
  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    const form = e.target;

    const orderData = {
      customerName: form.elements.customerName.value,
      email: form.elements.email.value,
      phone: form.elements.phone.value,
      address: form.elements.address.value,
      items: cart.map((item) => ({
        productId: item._id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
      })),
      totalAmount: cartTotal,
    };

    try {
      const response = await fetch("http://localhost:5000/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(orderData),
      });

      if (!response.ok) {
        throw new Error("Order failed");
      }

     setCart([]);
    setCheckoutOpen(false);
    setOrderSuccess(true);
    } catch (error) {
      alert("Failed to place order. Please try again.");
    }
  };
  const fetchOrders = async () => {
  try {
    const response = await fetch("http://localhost:5000/api/orders");
    const data = await response.json();
    setOrders(data);
    setOrdersOpen(true);
  } catch (error) {
    alert("Failed to fetch orders");
  }
};
const handleAuthSubmit = async (e) => {
  e.preventDefault();

  const endpoint =
    authMode === "login" ? "login" : "signup";

  const body =
    authMode === "login"
      ? { email: authEmail, password: authPassword }
      : {
          name: authName,
          email: authEmail,
          password: authPassword,
        };

  try {
    const response = await fetch(
      `http://localhost:5000/api/auth/${endpoint}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      alert(data.message || "Authentication failed");
      return;
    }

    setLoggedInUser(data.user);
    setAuthOpen(false);
    setAuthName("");
    setAuthEmail("");
    setAuthPassword("");

    alert(data.message);
  } catch (error) {
    alert("Server connection failed");
  }
};
    // ADMIN - SAVE PRODUCT
  const handleProductSubmit = async (e) => {
    e.preventDefault();

    const url = editingProductId
      ? `http://localhost:5000/api/products/${editingProductId}`
      : "http://localhost:5000/api/products";

    try {
      const response = await fetch(url, {
        method: editingProductId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...productForm,
          price: Number(productForm.price),
          stock: Number(productForm.stock),
        }),
      });

      if (!response.ok) {
        alert("Failed to save product");
        return;
      }

      const updatedProducts = await fetch(
        "http://localhost:5000/api/products"
      );
      setProducts(await updatedProducts.json());

      setProductForm({
        name: "",
        category: "",
        description: "",
        price: "",
        image: "",
        stock: "",
      });

      setEditingProductId(null);
      alert("Product saved successfully!");
    } catch (error) {
      alert("Server error");
    }
  };

  // ADMIN - EDIT PRODUCT
  const editProduct = (product) => {
    setEditingProductId(product._id);

    setProductForm({
      name: product.name,
      category: product.category,
      description: product.description,
      price: product.price,
      image: product.image,
      stock: product.stock,
    });

    setAdminOpen(true);
  };

  // ADMIN - DELETE PRODUCT
  const deleteProduct = async (id) => {
    if (!window.confirm("Delete this product?")) return;

    try {
      const response = await fetch(
        `http://localhost:5000/api/products/${id}`,
        { method: "DELETE" }
      );

      if (!response.ok) {
        alert("Failed to delete product");
        return;
      }

      setProducts((prev) => prev.filter((product) => product._id !== id));
      alert("Product deleted successfully!");
    } catch (error) {
      alert("Server error");
    }
  }
  return (
    <div className="app">

      {/* NAVBAR */}
<nav className="navbar">
  <div className="logo">
    SHOPORA<span>.</span>
  </div>

  <div className="nav-links">
    <a href="#home">Home</a>
    <a href="#categories">Categories</a>
    <a href="#products">Shop</a>
    <a href="#footer">About</a>
  </div>

  <div className="nav-actions">
    <div className="search-box">
      <Search size={18} />
      <input
        type="text"
        placeholder="Search products..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
    </div>

    {/* Wishlist */}
    <button className="icon-btn" title="Wishlist">
      <Heart size={20} />
    </button>

    {/* My Orders */}
    <button className="orders-btn" onClick={fetchOrders}>
      My Orders
    </button>
    {loggedInUser?.role === "admin" && (
  <button
    className="orders-btn"
    onClick={() => {
      setEditingProductId(null);
      setProductForm({
        name: "",
        category: "",
        description: "",
        price: "",
        image: "",
        stock: "",
      });
      setAdminOpen(!adminOpen);
    }}
  >
    Admin Panel
  </button>
)}
    {loggedInUser && (
    <button
      className="orders-btn"
      onClick={() => {
        setLoggedInUser(null);
        setAuthOpen(false);
        alert("Logged out successfully!");
      }}
    >
      Logout
    </button>
  )}
    {/* Shopping Cart */}
    <button
      className="icon-btn cart-btn"
      title="Shopping Cart"
      onClick={() => setCartOpen(!cartOpen)}
    >
      <ShoppingCart size={20} />
      <span className="cart-count">{cartCount}</span>
    </button>

    {/* Login / Signup */}
    <button
      className="icon-btn"
      title="Login / Signup"
      type="button"
      onClick={() => {
        console.log("Login button clicked");
        setAuthMode("login");
        setAuthOpen(true);
      }}
    >
      <User size={20} />
    </button>

    {/* Mobile Menu */}
    <button className="mobile-menu" title="Menu">
      <Menu size={22} />
    </button>
  </div>
</nav>
      {/* HERO SECTION */}
      <section className="hero" id="home">
        <div className="hero-content">
          <span className="hero-tag">
            YOUR EVERYDAY SHOPPING DESTINATION
          </span>

          <h1>
            Discover products
            <br />
            you'll <span>love.</span>
          </h1>

          <p>
            Explore a world of style, technology and everyday essentials.
            Find your favorites at prices you'll love.
          </p>

          <a href="#products" className="hero-btn">
            Shop Now <ArrowRight size={18} />
          </a>

          <div className="hero-stats">
            <div>
              <h3>10K+</h3>
              <span>Happy Customers</span>
            </div>

            <div>
              <h3>500+</h3>
              <span>Products</span>
            </div>

            <div>
              <h3>4.9</h3>
              <span>Customer Rating</span>
            </div>
          </div>
        </div>

        <div className="hero-image">
          <img
            src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1000&q=80"
            alt="Shopora shopping collection"
          />
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="categories-section" id="categories">
        <div className="section-heading">
          <div>
            <span className="section-tag">EXPLORE</span>
            <h2>Shop by Category</h2>
          </div>
        </div>

        <div className="categories-container">
          {categories.map((category, index) => (
            <button
              key={category}
              className={`category-item ${
                selectedCategory === category ? "active" : ""
              }`}
              onClick={() => setSelectedCategory(category)}
            >
              <div className="category-icon">
                {index === 0
                  ? "🛍️"
                  : index === 1
                  ? "🎧"
                  : index === 2
                  ? "👟"
                  : "✨"}
              </div>

              <span>{category}</span>
            </button>
          ))}
        </div>
      </section>

      {/* PRODUCTS */}
      <section className="products-section" id="products">
        <div className="section-heading">
          <div>
            <span className="section-tag">OUR COLLECTION</span>
            <h2>Featured Products</h2>
            <p>Discover our handpicked products just for you.</p>
          </div>

          <a href="#products" className="view-all">
            Explore All <ArrowRight size={16} />
          </a>
        </div>
          {/* ADMIN PRODUCT PANEL */}
{adminOpen && loggedInUser?.role === "admin" && (
  <div className="admin-panel">
    <h2>{editingProductId ? "Edit Product" : "Add New Product"}</h2>

    <form onSubmit={handleProductSubmit} className="admin-form">
      <input
        placeholder="Product Name"
        value={productForm.name}
        onChange={(e) =>
          setProductForm({ ...productForm, name: e.target.value })
        }
        required
      />

      <input
        placeholder="Category"
        value={productForm.category}
        onChange={(e) =>
          setProductForm({ ...productForm, category: e.target.value })
        }
        required
      />

      <input
        placeholder="Description"
        value={productForm.description}
        onChange={(e) =>
          setProductForm({ ...productForm, description: e.target.value })
        }
        required
      />

      <input
        type="number"
        placeholder="Price"
        value={productForm.price}
        onChange={(e) =>
          setProductForm({ ...productForm, price: e.target.value })
        }
        required
      />

      <input
        placeholder="Image URL"
        value={productForm.image}
        onChange={(e) =>
          setProductForm({ ...productForm, image: e.target.value })
        }
        required
      />

      <input
        type="number"
        placeholder="Stock"
        value={productForm.stock}
        onChange={(e) =>
          setProductForm({ ...productForm, stock: e.target.value })
        }
        required
      />

      <button type="submit" className="checkout-btn">
        {editingProductId ? "Update Product" : "Add Product"}
      </button>

      <button
        type="button"
        className="continue-shopping"
        onClick={() => {
          setEditingProductId(null);
          setProductForm({
            name: "",
            category: "",
            description: "",
            price: "",
            image: "",
            stock: "",
          });
        }}
      >
        Clear Form
      </button>
    </form>
  </div>
)}
        {loading && (
          <div className="status-message">
            Loading products...
          </div>
        )}

        {error && (
          <div className="status-message error-message">
            {error}
            <p>Make sure your backend server is running.</p>
          </div>
        )}

        {!loading && !error && (
          <>
            {filteredProducts.length === 0 ? (
              <div className="status-message">
                No products found.
              </div>
            ) : (
              <div className="product-grid">
                {filteredProducts.map((product) => (
                  <div className="product-card" key={product._id}>
                    <div className="product-image">
                      <img
                        src={product.image}
                        alt={product.name}
                      />

                      <button
                        className="wishlist-btn"
                        title="Add to Wishlist"
                      >
                        <Heart size={18} />
                      </button>
                    </div>

                    <div className="product-info">
                      <span className="product-category">
                        {product.category}
                      </span>

                      <h3>{product.name}</h3>

                      <p className="product-description">
                        {product.description}
                      </p>

                      <div className="product-rating">
                        <Star size={15} fill="currentColor" />
                        <span>4.8</span>
                        <span className="rating-count">
                          (120 reviews)
                        </span>
                      </div>

                      <div className="product-bottom">
                        <span className="product-price">
                          ₹{product.price.toLocaleString("en-IN")}
                        </span>

                        <button
                          className="add-cart-btn"
                          onClick={() => addToCart(product)}
                        >
                          <ShoppingCart size={16} />
                          Add
                        </button>
                      </div>

                      <p className="stock-info">
                        {product.stock > 0
                          ? `${product.stock} items available`
                          : "Out of stock"}
                      </p>
                      {loggedInUser?.role === "admin" && (
  <div className="admin-product-actions">
    <button onClick={() => editProduct(product)}>
      Edit
    </button>

    <button onClick={() => deleteProduct(product._id)}>
      Delete
    </button>
  </div>
)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </section>

      {/* SHOPPING CART DRAWER */}
      {cartOpen && (
        <div
          className="cart-overlay"
          onClick={() => setCartOpen(false)}
        >
          <div
            className="cart-drawer"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="cart-header">
              <h2>Your Shopping Cart ({cartCount})</h2>

              <button
                className="cart-close"
                onClick={() => setCartOpen(false)}
              >
                <X size={22} />
              </button>
            </div>

            {cart.length === 0 ? (
              <div className="empty-cart">
                <ShoppingCart size={55} />
                <h3>Your cart is empty</h3>
                <p>Looks like you haven't added anything yet.</p>

                <button
                  className="continue-shopping"
                  onClick={() => setCartOpen(false)}
                >
                  Continue Shopping
                </button>
              </div>
            ) : (
              <>
                <div className="cart-items">
                  {cart.map((item) => (
                    <div className="cart-item" key={item._id}>
                      <img src={item.image} alt={item.name} />

                      <div className="cart-item-details">
                        <h3>{item.name}</h3>
                        <p>₹{item.price.toLocaleString("en-IN")}</p>

                        <div className="quantity-controls">
                          <button
                            onClick={() =>
                              updateQuantity(item._id, -1)
                            }
                            aria-label="Decrease quantity"
                          >
                            <Minus size={15} />
                          </button>

                          <span>{item.quantity}</span>

                          <button
                            onClick={() =>
                              updateQuantity(item._id, 1)
                            }
                            aria-label="Increase quantity"
                          >
                            <Plus size={15} />
                          </button>
                        </div>
                      </div>

                      <button
                        className="remove-item"
                        onClick={() => removeFromCart(item._id)}
                        title="Remove product"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="cart-footer">
                  <div className="cart-total">
                    <span>Subtotal</span>
                    <strong>
                      ₹{cartTotal.toLocaleString("en-IN")}
                    </strong>
                  </div>

                  <p className="cart-note">
                    Shipping and taxes calculated at checkout.
                  </p>

                  <button
                    className="checkout-btn"
                    onClick={() => {
                      setCartOpen(false);
                      setCheckoutOpen(true);
                    }}
                  >
                    Proceed to Checkout
                  </button>

                  <button
                    className="continue-shopping"
                    onClick={() => setCartOpen(false)}
                  >
                    Continue Shopping
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* CHECKOUT */}
      {checkoutOpen && (
        <div className="cart-overlay">
          <div className="cart-drawer checkout-drawer">
            <div className="cart-header">
              <h2>Checkout</h2>

              <button
                className="cart-close"
                onClick={() => setCheckoutOpen(false)}
              >
                <X size={22} />
              </button>
            </div>

            <form
              className="checkout-form"
              onSubmit={handlePlaceOrder}
            >
              <input
                name="customerName"
                type="text"
                placeholder="Full Name"
                required
              />

              <input
                name="email"
                type="email"
                placeholder="Email Address"
                required
              />

              <input
                name="phone"
                type="tel"
                placeholder="Phone Number"
                required
              />

              <textarea
                name="address"
                placeholder="Delivery Address"
                required
              />

              <h3>Order Summary</h3>

              {cart.map((item) => (
                <p key={item._id}>
                  {item.name} × {item.quantity} — ₹
                  {(item.price * item.quantity).toLocaleString("en-IN")}
                </p>
              ))}

              <h3>
                Total: ₹{cartTotal.toLocaleString("en-IN")}
              </h3>

              <button type="submit" className="checkout-btn">
                Place Order
              </button>
            </form>
          </div>
        </div>
      )}
{/* LOGIN / SIGNUP */}
{authOpen && (
  <div
    className="checkout-overlay"
    onClick={() => setAuthOpen(false)}
  >
    <div
      className="checkout-box"
      onClick={(e) => e.stopPropagation()}
    >
      {/* CLOSE BUTTON */}
      <button
        onClick={() => setAuthOpen(false)}
        style={{
          float: "right",
          border: "none",
          background: "none",
          cursor: "pointer",
          fontSize: "22px",
        }}
      >
        ✕
      </button>

      {/* TITLE */}
      <h2>
        {authMode === "login" ? "Welcome Back!" : "Create Account"}
      </h2>

      <p>
        {authMode === "login"
          ? "Login to your Shopora account"
          : "Join Shopora today"}
      </p>

      {/* FORM */}
      <form onSubmit={handleAuthSubmit}>
        {authMode === "signup" && (
          <input
            type="text"
            placeholder="Full Name"
            value={authName}
            onChange={(e) => setAuthName(e.target.value)}
            required
          />
        )}

        <input
          type="email"
          placeholder="Email Address"
          value={authEmail}
          onChange={(e) => setAuthEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Password"
          value={authPassword}
          onChange={(e) => setAuthPassword(e.target.value)}
          required
        />

        <button type="submit" className="checkout-btn">
          {authMode === "login" ? "Login" : "Sign Up"}
        </button>
      </form>

      {/* SWITCH LOGIN / SIGNUP */}
      <p style={{ marginTop: "15px" }}>
        {authMode === "login"
          ? "Don't have an account?"
          : "Already have an account?"}
      </p>

      <button
        onClick={() => {
          setAuthMode(authMode === "login" ? "signup" : "login");
          setAuthName("");
          setAuthEmail("");
          setAuthPassword("");
        }}
        style={{
          border: "none",
          background: "none",
          color: "#ff4f9a",
          cursor: "pointer",
          fontWeight: "bold",
        }}
      >
        {authMode === "login" ? "Sign Up" : "Login"}
      </button>
    </div>
  </div>
)}
      {/* NEWSLETTER */}
      <section className="newsletter-section">
        <div className="newsletter-content">
          <h2>Stay in the loop</h2>
          <p>
            Discover new arrivals, exclusive offers and exciting deals.
          </p>

          <div className="newsletter-form">
            <input
              type="email"
              placeholder="Enter your email address"
            />
            <button>Subscribe</button>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer" id="footer">
        <div className="footer-brand">
          <h2>
            SHOPORA<span>.</span>
          </h2>
          <p>
            Your one-stop destination for products that make
            everyday life better.
          </p>
        </div>

        <div className="footer-links">
          <div>
            <h4>Quick Links</h4>
            <a href="#home">Home</a>
            <a href="#categories">Categories</a>
            <a href="#products">Shop</a>
          </div>

          <div>
            <h4>Customer Support</h4>
            <a href="#footer">Contact Us</a>
            <a href="#footer">FAQs</a>
            <a href="#footer">Shipping</a>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© 2026 Shopora. All rights reserved.</p>
        </div>
      </footer>
      {/* MY ORDERS */}
{ordersOpen && (
  <div className="checkout-overlay">
    <div className="checkout-box orders-box">
      <button
        className="close-btn"
        onClick={() => setOrdersOpen(false)}
      >
        ×
      </button>

      <h2>My Orders</h2>

      {orders.length === 0 ? (
        <p>No orders found.</p>
      ) : (
        orders.map((order) => (
          <div className="order-card" key={order._id}>
            <h3>{order.customerName}</h3>
            <p>Email: {order.email}</p>
            <p>Phone: {order.phone}</p>
            <p>Address: {order.address}</p>

            <h4>Items:</h4>

                        {order.items.map((item, index) => (
              <p key={index}>
                {item.name} × {item.quantity} — ₹{item.price * item.quantity}
              </p>
            ))}

            <h4>Total: ₹{order.totalAmount}</h4>
          </div>
        ))
      )}
    </div>
  </div>
)}

      {/* ORDER SUCCESS */}
      {orderSuccess && (
        <div className="checkout-overlay">
          <div className="checkout-box order-success">
            <div className="success-icon">✓</div>

            <h2>Order Placed Successfully!</h2>

            <p>Thank you for shopping with Shopora.</p>
            <p>Your order has been confirmed.</p>

            <button
              className="checkout-btn"
              onClick={() => setOrderSuccess(false)}
            >
              Continue Shopping
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

export default App;
