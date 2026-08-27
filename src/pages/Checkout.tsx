import { useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useCart } from "@/contexts/CartContext";
import { createOrder } from "@/lib/orderService";
import { BANK_DETAILS, CRAFTER_WHATSAPP } from "@/lib/productConstants";
import { CheckCircle2, ShoppingBag } from "lucide-react";

const SHIPPING = 500;

const CheckoutForm = () => {
  const { items, totalPrice, clearCart } = useCart();

  const grandTotal = totalPrice + SHIPPING;

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    postal_code: "",
    delivery_notes: "",
  });

  const [step, setStep] = useState<"details" | "payment">("details");
  const [processing, setProcessing] = useState(false);
  const [payError, setPayError] = useState("");
  const [success, setSuccess] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const [orderNumber, setOrderNumber] = useState("");
  const [toast, setToast] = useState("");

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 4000);
  };

  const handleField = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const validateDetails = () => {
    if (!form.name.trim()) { showToast("Full name is required"); return false; }
    if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email)) { showToast("Valid email is required"); return false; }
    if (!form.phone.trim()) { showToast("Phone number is required"); return false; }
    if (!form.address.trim()) { showToast("Delivery address is required"); return false; }
    if (!form.city.trim()) { showToast("City is required"); return false; }
    if (!form.postal_code.trim()) { showToast("Postal code is required"); return false; }
    return true;
  };

  const buildOrderMessage = (createdOrderNumber: string) => {
    const itemLines = items.map((item, index) => {
      const leatherBits = [
        item.selectedHideName,
        item.selectedHideAnimalType,
        item.selectedHideLeatherGrain,
        item.selectedHideFinishing,
      ].filter(Boolean).join(" · ");
      return [
        `${index + 1}. ${item.name}`,
        leatherBits ? `   Leather: ${leatherBits}` : "",
        `   Qty: ${item.quantity}`,
        `   Price: Rs ${(item.price * item.quantity).toLocaleString()}`,
      ].filter(Boolean).join("\n");
    }).join("\n");

    return [
      "THE BUMBLE STUDIO — ORDER CONFIRMATION",
      "",
      `Order #: ${createdOrderNumber}`,
      "",
      "CUSTOMER",
      `Name: ${form.name}`,
      `Phone: ${form.phone}`,
      `Email: ${form.email}`,
      `Address: ${form.address}, ${form.city}, ${form.postal_code}`,
      form.delivery_notes.trim() ? `Notes: ${form.delivery_notes.trim()}` : "",
      "",
      "ITEMS",
      itemLines,
      "",
      `Subtotal: Rs ${totalPrice.toLocaleString()}`,
      `Delivery: Rs ${SHIPPING.toLocaleString()}`,
      `TOTAL: Rs ${grandTotal.toLocaleString()}`,
      "",
      "Please deposit the amount to:",
      `Account No: ${BANK_DETAILS.accountNo}`,
      BANK_DETAILS.bank,
      BANK_DETAILS.branch,
      BANK_DETAILS.accountName,
      "",
      "Delivery within 3 weeks.",
    ].filter((line) => line !== "").join("\n");
  };

  const confirmWithCrafter = async () => {
    if (!validateDetails()) {
      setStep("details");
      return;
    }

    setProcessing(true);
    setPayError("");
    try {
      const order = await createOrder({
        customer_name: form.name,
        customer_email: form.email,
        customer_phone: form.phone,
        shipping_address: form.address,
        shipping_city: form.city,
        shipping_postal_code: form.postal_code,
        payment_method: "bank",
        total_amount: grandTotal,
        advance_payment_amount: grandTotal,
        payment_slip_url: "",
        payment_slip_name: "Bank deposit - confirmed with crafter via WhatsApp",
        delivery_instructions: form.delivery_notes || undefined,
        items: items.map((i) => ({
          product_id: i.productId,
          product_name: i.name,
          quantity: i.quantity,
          unit_price: i.price,
          total_price: i.price * i.quantity,
          variant_id: i.variantId || null,
          selected_hide_id: i.selectedHideId || null,
          selected_hide_cost_per_product: i.selectedHideCostPerProduct || 0,
        })),
      });

      const message = buildOrderMessage(order.order_number);
      try {
        await navigator.clipboard.writeText(message);
        showToast("Order details copied to clipboard");
      } catch {
        showToast("Could not copy automatically. WhatsApp will still open with the order details.");
      }

      window.open(
        `https://wa.me/${CRAFTER_WHATSAPP}?text=${encodeURIComponent(message)}`,
        "_blank",
        "noopener,noreferrer"
      );

      clearCart();
      setOrderNumber(order.order_number);
      setShowPopup(true);
      setTimeout(() => {
        setShowPopup(false);
        setSuccess(true);
      }, 2800);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "An unexpected error occurred";
      showToast(msg);
      setPayError(msg);
    } finally {
      setProcessing(false);
    }
  };

  if (showPopup) {
    return (
      <div style={{
        position: "fixed", inset: 0, zIndex: 9999,
        background: "rgba(251,250,246,0.97)", backdropFilter: "blur(12px)",
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        animation: "popupFadeIn 0.4s ease",
      }}>
        <style>{`
          @keyframes popupFadeIn { from { opacity:0; transform:scale(0.92) } to { opacity:1; transform:scale(1) } }
          @keyframes popupRing { 0%,100% { transform:scale(1) } 30% { transform:scale(1.15) } 60% { transform:scale(0.97) } }
          @keyframes popupCheck { from { stroke-dashoffset:60 } to { stroke-dashoffset:0 } }
          @keyframes confettiDrop { from { opacity:1; transform:translateY(-40px) rotate(0deg) } to { opacity:0; transform:translateY(120px) rotate(360deg) } }
        `}</style>

        {[...Array(18)].map((_, i) => (
          <div key={i} style={{
            position: "absolute",
            width: 8 + (i % 3) * 4,
            height: 8 + (i % 3) * 4,
            borderRadius: i % 2 === 0 ? "50%" : 2,
            background: i % 3 === 0 ? "var(--bs-gold)" : i % 3 === 1 ? "#17331f" : "rgba(154,123,45,0.5)",
            top: `${10 + (i * 17) % 60}%`,
            left: `${5 + (i * 19) % 90}%`,
            animation: `confettiDrop ${1.2 + (i % 4) * 0.3}s ease ${(i % 5) * 0.1}s forwards`,
            pointerEvents: "none",
          }} />
        ))}

        <div style={{
          width: 110, height: 110, borderRadius: "50%",
          background: "rgba(201,168,76,0.12)",
          border: "3px solid var(--bs-gold)",
          display: "flex", alignItems: "center", justifyContent: "center",
          marginBottom: 28,
          animation: "popupRing 0.7s ease 0.3s both",
          boxShadow: "0 0 60px rgba(201,168,76,0.3)",
        }}>
          <svg width="52" height="52" viewBox="0 0 52 52" fill="none">
            <circle cx="26" cy="26" r="25" stroke="var(--bs-gold)" strokeWidth="2" opacity="0.3" />
            <path
              d="M14 27l9 9 16-18"
              stroke="var(--bs-gold)"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="60"
              style={{ animation: "popupCheck 0.5s ease 0.5s both" }}
            />
          </svg>
        </div>

        <p style={{
          fontFamily: '"Cormorant Garamond",serif',
          fontSize: "clamp(28px,5vw,48px)", fontWeight: 300,
          color: "var(--bs-cream)", marginBottom: 12, textAlign: "center",
        }}>
          Order Confirmed with the Crafter
        </p>
        <p style={{
          color: "var(--bs-gold)", fontSize: 15,
          fontFamily: '"Cormorant Garamond",serif', letterSpacing: ".06em",
          marginBottom: 8,
        }}>
          Order #{orderNumber}
        </p>
        <p style={{ color: "var(--bs-cream-dim)", fontSize: 13, textAlign: "center", maxWidth: 340 }}>
          Thank you, {form.name}. Your order details were copied and sent to the crafter on WhatsApp.
        </p>
      </div>
    );
  }

  if (success) {
    return (
      <div style={{ textAlign: "center", padding: "80px 40px", maxWidth: 560, margin: "0 auto" }}>
        <div style={{
          width: 80, height: 80, borderRadius: "50%",
          background: "rgba(201,168,76,0.15)", border: "2px solid var(--bs-gold)",
          display: "flex", alignItems: "center", justifyContent: "center",
          margin: "0 auto 24px",
        }}>
          <CheckCircle2 size={40} style={{ color: "var(--bs-gold)" }} />
        </div>
        <h2 style={{ fontFamily: '"Cormorant Garamond",serif', fontSize: 42, fontWeight: 300, color: "var(--bs-cream)", marginBottom: 12 }}>
          Order Confirmed
        </h2>
        <p style={{ color: "var(--bs-cream-dim)", fontSize: 14, lineHeight: 1.8, marginBottom: 8 }}>
          Thank you, {form.name}. Your order has been confirmed with the crafter.
        </p>
        <p style={{ color: "var(--bs-gold)", fontSize: 16, fontFamily: '"Cormorant Garamond",serif', marginBottom: 32 }}>
          Order #{orderNumber}
        </p>
        <p style={{ color: "var(--bs-cream-dim)", fontSize: 13, lineHeight: 1.8, marginBottom: 32 }}>
          Your product will be delivered within 3 weeks.<br />
          Use your order number to track crafting progress.
        </p>
        <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
          <Link to="/products" className="bs-btn-primary">Continue Shopping</Link>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 1000, margin: "0 auto", padding: "48px 60px 80px" }} className="checkout-wrap">

      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 48 }}>
        {(["details", "payment"] as const).map((s, i) => (
          <div key={s} style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{
              width: 32, height: 32, borderRadius: "50%",
              background: step === s || (s === "details" && step === "payment") ? "var(--bs-gold)" : "transparent",
              border: `2px solid ${step === s || (s === "details" && step === "payment") ? "var(--bs-gold)" : "var(--bs-border)"}`,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 13, fontWeight: 600,
              color: step === s || (s === "details" && step === "payment") ? "var(--bs-deep)" : "var(--bs-cream-dim)",
            }}>
              {s === "details" && step === "payment" ? "✓" : i + 1}
            </div>
            <span style={{ fontSize: 12, letterSpacing: ".12em", textTransform: "uppercase", color: step === s ? "var(--bs-gold)" : "var(--bs-cream-dim)" }}>
              {s === "details" ? "Delivery Details" : "Confirm Order"}
            </span>
            {i === 0 && <span style={{ width: 40, height: 1, background: "var(--bs-border)" }} />}
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 40, alignItems: "start" }} className="checkout-layout">

        <div>
          {step === "details" ? (
            <div style={{ background: "var(--bs-card)", border: "1px solid var(--bs-border)", borderRadius: 20, padding: 40 }} className="checkout-card-pad">
              <h2 style={{ fontFamily: '"Cormorant Garamond",serif', fontSize: 28, fontWeight: 500, color: "var(--bs-cream)", marginBottom: 16 }}>
                Delivery Details
              </h2>

              <div style={{
                display: "flex", alignItems: "center", gap: 8,
                background: "rgba(201,168,76,0.08)", border: "1px solid var(--bs-border)",
                borderRadius: 10, padding: "10px 14px", marginBottom: 24,
                fontSize: 12.5, color: "var(--bs-gold)", letterSpacing: ".04em",
              }}>
                <span aria-hidden="true">🇱🇰</span>
                Delivery in Sri Lanka only — we do not support international orders yet.
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }} className="details-grid">
                {[
                  { name: "name", label: "Full Name *", placeholder: "Kamal Perera", type: "text" },
                  { name: "email", label: "Email Address *", placeholder: "kamal@example.com", type: "email" },
                  { name: "phone", label: "Phone Number *", placeholder: "+94 77 123 4567", type: "tel" },
                  { name: "postal_code", label: "Postal Code *", placeholder: "10100", type: "text" },
                ].map((f) => (
                  <div key={f.name}>
                    <label className="bs-form-label">{f.label}</label>
                    <input
                      className="bs-form-input"
                      name={f.name}
                      type={f.type}
                      placeholder={f.placeholder}
                      value={form[f.name as keyof typeof form]}
                      onChange={handleField}
                      required
                    />
                  </div>
                ))}

                <div style={{ gridColumn: "1 / -1" }}>
                  <label className="bs-form-label">Delivery Address *</label>
                  <input
                    className="bs-form-input"
                    name="address"
                    type="text"
                    placeholder="No. 42, Galle Road"
                    value={form.address}
                    onChange={handleField}
                    required
                  />
                </div>

                <div style={{ gridColumn: "1 / -1" }}>
                  <label className="bs-form-label">City *</label>
                  <input
                    className="bs-form-input"
                    name="city"
                    type="text"
                    placeholder="Colombo"
                    value={form.city}
                    onChange={handleField}
                    required
                  />
                </div>

                <div style={{ gridColumn: "1 / -1" }}>
                  <label className="bs-form-label">Delivery Notes (optional)</label>
                  <textarea
                    className="bs-form-input"
                    name="delivery_notes"
                    rows={3}
                    placeholder="Any special delivery instructions…"
                    value={form.delivery_notes}
                    onChange={handleField}
                  />
                </div>
              </div>

              <button
                onClick={() => { if (validateDetails()) setStep("payment"); }}
                className="bs-btn-primary"
                style={{ marginTop: 28, width: "100%", justifyContent: "center" }}
              >
                Continue to Confirm
              </button>
            </div>
          ) : (
            <div style={{ background: "var(--bs-card)", border: "1px solid var(--bs-border)", borderRadius: 20, padding: 40 }} className="checkout-card-pad">
              <h2 style={{ fontFamily: '"Cormorant Garamond",serif', fontSize: 28, fontWeight: 500, color: "var(--bs-cream)", marginBottom: 20 }}>
                Confirm with the Crafter
              </h2>

              <div style={{ background: "rgba(201,168,76,0.06)", border: "1px solid var(--bs-border)", borderRadius: 10, padding: "16px 18px", fontSize: 14, color: "var(--bs-cream-dim)", marginBottom: 20, lineHeight: 1.8 }}>
                Please deposit your amount to the below bank and click the below button to confirm your order with the crafter.
                Within 3 weeks your product will be delivered to you.
              </div>

              <div style={{ border: "1px solid var(--bs-border)", borderRadius: 12, padding: "18px 20px", marginBottom: 24 }}>
                <p style={{ fontSize: 10, letterSpacing: ".16em", textTransform: "uppercase", color: "var(--bs-gold)", marginBottom: 12 }}>
                  Bank Details
                </p>
                <p style={{ fontSize: 14, color: "var(--bs-cream)", lineHeight: 1.8 }}>
                  Account No: {BANK_DETAILS.accountNo}<br />
                  {BANK_DETAILS.bank}<br />
                  {BANK_DETAILS.branch}<br />
                  {BANK_DETAILS.accountName}
                </p>
                <p style={{ fontSize: 13, color: "var(--bs-gold)", marginTop: 12, fontFamily: '"Cormorant Garamond",serif' }}>
                  Amount to deposit: Rs {grandTotal.toLocaleString()}
                </p>
              </div>

              {payError && (
                <div style={{ background: "rgba(231,76,60,0.1)", border: "1px solid rgba(231,76,60,0.3)", borderRadius: 10, padding: "12px 16px", fontSize: 13, color: "#e74c3c", marginBottom: 16 }}>
                  {payError}
                </div>
              )}

              <button
                type="button"
                onClick={confirmWithCrafter}
                className="bs-btn-primary"
                disabled={processing}
                style={{ width: "100%", justifyContent: "center", opacity: processing ? 0.6 : 1 }}
              >
                {processing ? "Confirming…" : "Confirm to Crafter"}
              </button>

              <button
                type="button"
                onClick={() => setStep("details")}
                style={{ display: "block", width: "100%", marginTop: 16, background: "none", border: "none", color: "var(--bs-cream-dim)", fontSize: 12, letterSpacing: ".1em", textTransform: "uppercase", cursor: "pointer" }}
              >
                ← Back to Delivery Details
              </button>
            </div>
          )}
        </div>

        <div style={{ background: "var(--bs-card)", border: "1px solid var(--bs-border)", borderRadius: 20, padding: 28, position: "sticky", top: "calc(var(--bs-nav-h) + 16px)" }}>
          <h3 style={{ fontFamily: '"Cormorant Garamond",serif', fontSize: 22, fontWeight: 500, color: "var(--bs-cream)", marginBottom: 20 }}>
            Your Order
          </h3>

          <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 20 }}>
            {items.map((item) => (
              <div key={item.id} style={{ display: "flex", gap: 12, alignItems: "center" }}>
                <img
                  src={item.image || ""}
                  alt={item.name}
                  style={{ width: 44, height: 44, borderRadius: 8, objectFit: "cover", flexShrink: 0, border: "1px solid var(--bs-border)" }}
                  onError={(e) => { e.currentTarget.style.display = "none"; }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: 13, color: "var(--bs-cream)", fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{item.name}</p>
                  {item.selectedHideName && (
                    <p style={{ fontSize: 11, color: "var(--bs-gold-dim)" }}>{item.selectedHideName}</p>
                  )}
                  <p style={{ fontSize: 11, color: "var(--bs-cream-dim)" }}>Qty: {item.quantity}</p>
                </div>
                <p style={{ fontSize: 14, color: "var(--bs-gold)", fontFamily: '"Cormorant Garamond",serif', flexShrink: 0 }}>
                  Rs {(item.price * item.quantity).toLocaleString()}
                </p>
              </div>
            ))}
          </div>

          <div style={{ borderTop: "1px solid var(--bs-border)", paddingTop: 16, display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "var(--bs-cream-dim)" }}>
              <span>Subtotal</span><span>Rs {totalPrice.toLocaleString()}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "var(--bs-cream-dim)" }}>
              <span>Delivery</span><span>Rs {SHIPPING.toLocaleString()}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 18, fontFamily: '"Cormorant Garamond",serif', color: "var(--bs-cream)", fontWeight: 500, paddingTop: 8, borderTop: "1px solid var(--bs-border)" }}>
              <span>Total</span>
              <span style={{ color: "var(--bs-gold)" }}>Rs {grandTotal.toLocaleString()}</span>
            </div>
            <div style={{ fontSize: 12, color: "var(--bs-cream-dim)" }}>
              Deposit to the bank, then confirm with the crafter
            </div>
          </div>
        </div>
      </div>

      <div className={`bs-toast${toast ? " show" : ""}`}>{toast}</div>

      <style>{`
        @media (max-width: 900px) {
          .checkout-layout { grid-template-columns: 1fr !important; }
          .checkout-wrap { padding: 40px 20px 60px !important; }
          .checkout-card-pad { padding: 24px !important; }
          .details-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
};

const Checkout = () => {
  const { items } = useCart();

  if (items.length === 0) {
    return (
      <div style={{ minHeight: "100vh", background: "var(--bs-deep)" }}>
        <Navbar />
        <div style={{ paddingTop: "var(--bs-nav-h)", textAlign: "center", padding: "120px 40px" }}>
          <ShoppingBag size={48} style={{ color: "var(--bs-gold-dim)", margin: "0 auto 20px" }} />
          <h2 style={{ fontFamily: '"Cormorant Garamond",serif', fontSize: 36, fontWeight: 300, color: "var(--bs-cream)", marginBottom: 16 }}>
            Your cart is empty
          </h2>
          <Link to="/products" className="bs-btn-primary">Browse Collection</Link>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "var(--bs-deep)" }}>
      <Navbar />
      <div style={{ paddingTop: "var(--bs-nav-h)" }}>
        <div className="bs-page-hero">
          <div className="bs-section-eyebrow">Secure Checkout</div>
          <h1 style={{ fontFamily: '"Cormorant Garamond",serif', fontSize: "clamp(40px,6vw,72px)", fontWeight: 300, color: "var(--bs-cream)", marginBottom: 12 }}>
            Checkout
          </h1>
        </div>
        <CheckoutForm />
      </div>
      <Footer />
    </div>
  );
};

export default Checkout;
