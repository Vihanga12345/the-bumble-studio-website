import { Link, useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useCart } from "@/contexts/CartContext";
import { Trash2, ShoppingBag, ArrowRight } from "lucide-react";

const PLACEHOLDER =
  "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=400&q=80";

const Cart = () => {
  const { items, removeFromCart, updateQuantity, totalPrice, clearCart } = useCart();
  const navigate = useNavigate();

  const SHIPPING = items.length > 0 ? 500 : 0;
  const grandTotal = totalPrice + SHIPPING;

  return (
    <div style={{ minHeight: "100vh", background: "var(--bs-deep)" }}>
      <Navbar />
      <div style={{ paddingTop: "var(--bs-nav-h)" }}>

        <div className="bs-page-hero">
          <div className="bs-section-eyebrow">Your Selection</div>
          <h1 style={{ fontFamily: '"Cormorant Garamond",serif', fontSize: "clamp(40px,6vw,72px)", fontWeight: 300, color: "var(--bs-cream)", marginBottom: 12 }}>
            Shopping Cart
          </h1>
        </div>

        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "48px 60px 80px" }} className="cart-wrap">
          {items.length === 0 ? (
            <div style={{ textAlign: "center", padding: "80px 0" }}>
              <ShoppingBag size={56} style={{ color: "var(--bs-gold-dim)", margin: "0 auto 20px" }} />
              <h2 style={{ fontFamily: '"Cormorant Garamond",serif', fontSize: 32, fontWeight: 300, color: "var(--bs-cream)", marginBottom: 12 }}>
                Your cart is empty
              </h2>
              <p style={{ color: "var(--bs-cream-dim)", fontSize: 14, marginBottom: 32 }}>
                Browse our collection and add pieces you love.
              </p>
              <Link to="/products" className="bs-btn-primary">Browse Collection</Link>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 40, alignItems: "start" }} className="cart-layout">

              {/* Items */}
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {items.map((item) => (
                  <div key={item.id} style={{
                    display: "flex", gap: 20, background: "var(--bs-card)",
                    border: "1px solid var(--bs-border)", borderRadius: 16, padding: 20,
                    alignItems: "center",
                  }} className="cart-item-row">
                    <img
                      src={item.image || PLACEHOLDER}
                      alt={item.name}
                      onError={(e) => { e.currentTarget.src = PLACEHOLDER; }}
                      style={{ width: 90, height: 90, borderRadius: 10, objectFit: "cover", flexShrink: 0, border: "1px solid var(--bs-border)" }}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <h3 style={{ fontFamily: '"Cormorant Garamond",serif', fontSize: 20, fontWeight: 500, color: "var(--bs-cream)", marginBottom: 4 }}>
                        {item.name}
                      </h3>
                      {item.selectedHideName && (
                        <p style={{ fontSize: 12, color: "var(--bs-gold-dim)", marginBottom: 2 }}>
                          Hide: {item.selectedHideName}
                          {item.selectedHideAnimalType ? ` · ${item.selectedHideAnimalType}` : ""}
                          {item.selectedHideFinishing ? ` · ${item.selectedHideFinishing}` : ""}
                        </p>
                      )}
                      <p style={{ fontSize: 16, color: "var(--bs-gold)", fontFamily: '"Cormorant Garamond",serif', marginTop: 6 }}>
                        Rs {item.price.toLocaleString()}
                      </p>
                    </div>

                    {/* Qty */}
                    <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        style={{ width: 30, height: 30, borderRadius: "50%", border: "1px solid var(--bs-border)", background: "transparent", color: "var(--bs-cream)", cursor: "pointer", fontSize: 16 }}
                      >−</button>
                      <span style={{ fontSize: 14, color: "var(--bs-cream)", minWidth: 20, textAlign: "center" }}>{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        style={{ width: 30, height: 30, borderRadius: "50%", border: "1px solid var(--bs-border)", background: "transparent", color: "var(--bs-cream)", cursor: "pointer", fontSize: 16 }}
                      >+</button>
                    </div>

                    {/* Line total */}
                    <div style={{ textAlign: "right", flexShrink: 0, minWidth: 80 }}>
                      <p style={{ fontSize: 18, color: "var(--bs-gold)", fontFamily: '"Cormorant Garamond",serif', fontWeight: 500 }}>
                        Rs {(item.price * item.quantity).toLocaleString()}
                      </p>
                    </div>

                    <button
                      onClick={() => removeFromCart(item.id)}
                      style={{ background: "none", border: "none", color: "var(--bs-cream-dim)", cursor: "pointer", padding: 4, flexShrink: 0 }}
                      aria-label="Remove"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}

                <button
                  onClick={clearCart}
                  style={{ alignSelf: "flex-start", background: "none", border: "none", color: "var(--bs-cream-dim)", fontSize: 12, letterSpacing: ".12em", textTransform: "uppercase", cursor: "pointer", marginTop: 4 }}
                >
                  Clear Cart
                </button>
              </div>

              {/* Order Summary */}
              <div style={{ background: "var(--bs-card)", border: "1px solid var(--bs-border)", borderRadius: 20, padding: 32, position: "sticky", top: "calc(var(--bs-nav-h) + 16px)" }}>
                <h3 style={{ fontFamily: '"Cormorant Garamond",serif', fontSize: 26, fontWeight: 500, color: "var(--bs-cream)", marginBottom: 24 }}>
                  Order Summary
                </h3>
                <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 20 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, color: "var(--bs-cream-dim)" }}>
                    <span>Subtotal ({items.reduce((s, i) => s + i.quantity, 0)} items)</span>
                    <span>Rs {totalPrice.toLocaleString()}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, color: "var(--bs-cream-dim)" }}>
                    <span>Delivery</span>
                    <span>Rs {SHIPPING.toLocaleString()}</span>
                  </div>
                </div>
                <div style={{ borderTop: "1px solid var(--bs-border)", paddingTop: 16, marginBottom: 24 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 20, fontFamily: '"Cormorant Garamond",serif', color: "var(--bs-cream)", fontWeight: 500 }}>
                    <span>Total</span>
                    <span style={{ color: "var(--bs-gold)" }}>Rs {grandTotal.toLocaleString()}</span>
                  </div>
                </div>

                <button
                  onClick={() => navigate("/checkout")}
                  className="bs-btn-primary"
                  style={{ width: "100%", justifyContent: "center", gap: 10 }}
                >
                  Proceed to Checkout <ArrowRight size={16} />
                </button>

                <Link to="/products" style={{ display: "block", textAlign: "center", marginTop: 16, fontSize: 12, color: "var(--bs-cream-dim)", textDecoration: "none", letterSpacing: ".1em", textTransform: "uppercase" }}>
                  Continue Shopping
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
      <Footer />

      <style>{`
        @media (max-width: 900px) {
          .cart-layout { grid-template-columns: 1fr !important; }
          .cart-wrap { padding: 40px 20px 60px !important; }
        }
        @media (max-width: 600px) {
          .cart-item-row { flex-wrap: wrap !important; }
        }
      `}</style>
    </div>
  );
};

export default Cart;
