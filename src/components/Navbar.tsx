import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, ShoppingBag } from "lucide-react";
import { useCart } from "@/contexts/CartContext";

const navLinks = [
  { path: "/", label: "Home" },
  { path: "/products", label: "Shop" },
  { path: "/about", label: "About" },
];

const CartIcon = () => {
  const { totalItems } = useCart();
  return (
    <Link
      to="/cart"
      aria-label="Shopping cart"
      style={{ position: "relative", display: "inline-flex", alignItems: "center", color: "var(--bs-on-dark)", textDecoration: "none" }}
    >
      <ShoppingBag size={20} />
      {totalItems > 0 && (
        <span
          style={{
            position: "absolute", top: -8, right: -10,
            background: "var(--bs-gold-lt)", color: "var(--bs-ink)",
            fontSize: 10, fontWeight: 700, lineHeight: 1,
            minWidth: 17, height: 17, borderRadius: 9,
            display: "flex", alignItems: "center", justifyContent: "center",
            padding: "0 4px",
          }}
        >
          {totalItems}
        </span>
      )}
    </Link>
  );
};

const Navbar = () => {
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location]);

  return (
    <>
      <nav
        className={`bs-nav${scrolled ? " scrolled" : ""}`}
        style={{ justifyContent: "space-between" }}
      >
        {/* Logo — left */}
        <Link to="/" style={{ display:"flex", alignItems:"center", gap:10, textDecoration:"none", flexShrink:0 }}>
          <img
            src="/bee.png"
            alt="Bumble Studio"
            style={{ width:42, height:42, borderRadius:"50%", objectFit:"cover", boxShadow:"0 0 20px rgba(154,123,45,0.3)" }}
          />
          <span style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:21, fontWeight:600, color:"var(--bs-on-dark)", letterSpacing:".04em" }}>
            Bumble Studio
          </span>
        </Link>

        {/* Desktop links — right */}
        <ul
          style={{ alignItems:"center", gap:28, listStyle:"none", margin:0, padding:0 }}
          className="bs-nav-links hidden md:flex"
        >
          {navLinks.map((link) => (
            <li key={link.path}>
              <Link
                to={link.path}
                style={{
                  fontSize:"10.5px", fontWeight:500, letterSpacing:".15em", textTransform:"uppercase",
                  color: location.pathname === link.path ? "var(--bs-gold-lt)" : "var(--bs-on-dark-dim)",
                  textDecoration:"none", position:"relative", transition:"color var(--bs-t)",
                  paddingBottom:4,
                }}
                onMouseEnter={e => { if (location.pathname !== link.path) (e.currentTarget as HTMLElement).style.color = "var(--bs-on-dark)"; }}
                onMouseLeave={e => { if (location.pathname !== link.path) (e.currentTarget as HTMLElement).style.color = "var(--bs-on-dark-dim)"; }}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Right group — cart + hamburger */}
        <div style={{ display:"flex", alignItems:"center", gap:18 }}>
          <CartIcon />
          <button
            className="md:hidden"
            onClick={() => setMobileOpen(!mobileOpen)}
            style={{ background:"none", border:"none", color:"var(--bs-on-dark)", cursor:"pointer", padding:4 }}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {mobileOpen && (
        <div style={{
          position:"fixed", top:"var(--bs-nav-h)", left:0, right:0, bottom:0,
          background:"rgba(18,41,28,0.98)", backdropFilter:"blur(20px)",
          zIndex:199, display:"flex", flexDirection:"column",
          alignItems:"center", justifyContent:"center", gap:32,
        }}>
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              style={{
                fontFamily:'"Cormorant Garamond",serif',
                fontSize:36, fontWeight:300,
                color: location.pathname === link.path ? "var(--bs-gold-lt)" : "var(--bs-on-dark)",
                textDecoration:"none",
              }}
            >
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </>
  );
};

export default Navbar;
