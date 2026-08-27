import { Link } from "react-router-dom";

const Footer = () => (
  <footer style={{
    background:"var(--bs-ink)",
    borderTop:"1px solid var(--bs-border-dark)",
    padding:"64px 60px 32px",
  }}>
    <div style={{ maxWidth:1300, margin:"0 auto" }}>
      <div style={{
        display:"grid",
        gridTemplateColumns:"2fr 1fr 1fr 1fr",
        gap:48,
        marginBottom:48,
      }}
        className="footer-grid"
      >
        {/* Brand */}
        <div>
          <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:16 }}>
            <img src="/bee.png" alt="Bumble Studio" style={{ width:40, height:40, borderRadius:"50%", objectFit:"cover" }} />
            <span style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:20, fontWeight:600, color:"var(--bs-on-dark)" }}>
              Bumble Studio
            </span>
          </div>
          <p style={{ fontSize:13, color:"var(--bs-on-dark-dim)", lineHeight:1.9, maxWidth:320, fontWeight:300 }}>
            Crafting timeless leather goods with traditional techniques, sustainable practices, and modern quality standards.
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h4 style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:18, fontWeight:500, color:"var(--bs-on-dark)", marginBottom:20 }}>
            Quick Links
          </h4>
          <ul style={{ listStyle:"none", display:"flex", flexDirection:"column", gap:10 }}>
            {[
              { to:"/", label:"Home" },
              { to:"/products", label:"Shop All Products" },
              { to:"/about", label:"About Us" },
            ].map((l) => (
              <li key={l.to}>
                <Link to={l.to} style={{ fontSize:13, color:"var(--bs-on-dark-dim)", textDecoration:"none", transition:"color var(--bs-t)" }}
                  onMouseEnter={e => (e.currentTarget.style.color="var(--bs-gold-lt)")}
                  onMouseLeave={e => (e.currentTarget.style.color="var(--bs-on-dark-dim)")}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Policies */}
        <div>
          <h4 style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:18, fontWeight:500, color:"var(--bs-on-dark)", marginBottom:20 }}>
            Policies
          </h4>
          <ul style={{ listStyle:"none", display:"flex", flexDirection:"column", gap:10 }}>
            {[
              { to:"/terms-and-conditions", label:"Terms & Conditions" },
              { to:"/privacy-policy", label:"Privacy Policy" },
              { to:"/refund-policy", label:"Refund Policy" },
            ].map((l) => (
              <li key={l.to}>
                <Link to={l.to} style={{ fontSize:13, color:"var(--bs-on-dark-dim)", textDecoration:"none", transition:"color var(--bs-t)" }}
                  onMouseEnter={e => (e.currentTarget.style.color="var(--bs-gold-lt)")}
                  onMouseLeave={e => (e.currentTarget.style.color="var(--bs-on-dark-dim)")}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h4 style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:18, fontWeight:500, color:"var(--bs-on-dark)", marginBottom:20 }}>
            Contact
          </h4>
          <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
            <a
              href="https://wa.me/94769876880"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display:"inline-flex", alignItems:"center", gap:8,
                fontSize:13, color:"var(--bs-gold-lt)", textDecoration:"none",
              }}
            >
              WhatsApp: +94 76 987 6880
            </a>
            <p style={{ fontSize:13, color:"var(--bs-on-dark-dim)" }}>
              Colombo, Sri Lanka
            </p>
          </div>
        </div>
      </div>

      <div style={{ borderTop:"1px solid var(--bs-border-dark)", paddingTop:24, textAlign:"center" }}>
        <p style={{ fontSize:12, color:"var(--bs-on-dark-dim)", letterSpacing:".05em" }}>
          © {new Date().getFullYear()} Bumble Studio. Handcrafted with passion and precision.
        </p>
      </div>
    </div>

    <style>{`
      @media (max-width:768px) {
        .footer-grid { grid-template-columns:1fr !important; gap:32px !important; }
        footer { padding:48px 20px 24px !important; }
      }
    `}</style>
  </footer>
);

export default Footer;
