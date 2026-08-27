import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import { fetchFeaturedProducts, fetchProducts } from "@/lib/productService";
import { useReveal } from "@/hooks/useReveal";
import { Product } from "@/integrations/supabase/types";

import craftImg from "@/assets/pexels-anntarazevich-5963070.jpg";
import heroImg from "@/assets/71bbc95c-415d-4474-97c0-43cd6dfc676a.png";

const HERO_BG = heroImg;
const CRAFT_IMG = craftImg;

const stats = [
  { num: "2", label: "Years of Crafting" },
  { num: "100+", label: "Pieces Crafted" },
  { num: "100%", label: "Handmade" },
  { num: "∞", label: "Lifetime Guarantee" },
];

const marqueeItems = [
  "Full-Grain Leather", "Handstitched", "Made in Sri Lanka",
  "Sustainable", "Timeless Design", "Custom Engravings",
];

const Index = () => {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Re-run reveal whenever products change
  useReveal([featuredProducts]);

  useEffect(() => {
    (async () => {
      setLoading(true);
      setError("");
      try {
        let products = await fetchFeaturedProducts();
        if (products.length === 0) {
          products = await fetchProducts();
        }
        setFeaturedProducts(products.slice(0, 3));
      } catch (e) {
        console.error("Failed to load products:", e);
        setError("Could not load products. Please refresh.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div style={{ minHeight:"100vh", background:"var(--bs-deep)" }}>
      <Navbar />

      {/* ===== HERO ===== */}
      <section style={{
        position:"relative",
        height:"calc(100vh - var(--bs-nav-h))",
        marginTop:"var(--bs-nav-h)",
        display:"flex", alignItems:"center", justifyContent:"flex-start",
        overflow:"hidden",
        background:"var(--bs-ink)",
      }}>
        {/* Background image */}
        <img
          src={HERO_BG}
          alt=""
          style={{
            position:"absolute", inset:0, width:"100%", height:"100%",
            objectFit:"cover", objectPosition:"center right",
          }}
          loading="eager"
        />
        {/* Overlay — dark green fading from the left for text contrast */}
        <div style={{
          position:"absolute", inset:0,
          background:"linear-gradient(90deg,rgba(18,41,28,0.92) 0%,rgba(18,41,28,0.72) 34%,rgba(18,41,28,0.25) 62%,rgba(18,41,28,0.05) 100%)",
        }} />
        <div style={{ position:"absolute", inset:32, border:"1px solid rgba(201,168,76,0.18)", borderRadius:4, pointerEvents:"none" }} />

        <div className="hero-text-inner" style={{ position:"relative", zIndex:1, textAlign:"left", maxWidth:560, padding:"0 40px 0 72px" }}>
          <div style={{
            display:"inline-flex", alignItems:"center", gap:14,
            fontSize:10, letterSpacing:".25em", textTransform:"uppercase", color:"var(--bs-gold-lt)",
            marginBottom:22, opacity:0, animation:"fadeUp .8s .2s forwards",
          }}>
            <span style={{ width:36, height:1, background:"var(--bs-gold-lt)", display:"inline-block" }} />
            Handcrafted in Sri Lanka
          </div>

          <h1 style={{
            fontFamily:'"Cormorant Garamond",serif',
            fontSize:"clamp(36px,5vw,62px)", fontWeight:300,
            lineHeight:1.08, color:"var(--bs-on-dark)", letterSpacing:"-.01em",
            marginBottom:18, opacity:0, animation:"fadeUp .9s .4s forwards",
          }}>
            Crafted to Last a{" "}
            <em style={{ fontStyle:"italic", color:"var(--bs-gold-lt)" }}>Lifetime</em>
          </h1>

          <p style={{
            fontSize:13, fontWeight:300, letterSpacing:".06em",
            color:"var(--bs-on-dark-dim)", lineHeight:1.85,
            maxWidth:400, margin:"0 0 36px",
            opacity:0, animation:"fadeUp .9s .6s forwards",
          }}>
            Premium handcrafted leather goods built with traditional techniques and sustainable practices
          </p>

          <div style={{
            display:"flex", alignItems:"center", justifyContent:"flex-start", gap:16, flexWrap:"wrap",
            opacity:0, animation:"fadeUp .9s .8s forwards",
          }}>
            <Link to="/products" className="bs-btn-primary">Shop Collection</Link>
            <Link
              to="/about"
              className="bs-btn-outline"
              style={{ color:"var(--bs-on-dark)", borderColor:"rgba(243,239,226,0.45)" }}
            >
              Our Story
            </Link>
          </div>
        </div>

      </section>

      {/* ===== STATS ===== */}
      <div style={{ background:"var(--bs-card)", borderTop:"1px solid var(--bs-border)", borderBottom:"1px solid var(--bs-border)", padding:"40px 0" }}>
        <div style={{ maxWidth:900, margin:"0 auto", display:"grid", gridTemplateColumns:"repeat(4,1fr)", textAlign:"center" }} className="stats-grid">
          {stats.map((s, i) => (
            <div key={i} style={{ padding:16, position:"relative" }}>
              {i > 0 && <div style={{ position:"absolute", left:0, top:"20%", bottom:"20%", width:1, background:"var(--bs-border)" }} />}
              <div style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:44, fontWeight:300, color:"var(--bs-gold)", lineHeight:1, marginBottom:6 }}>
                {s.num}
              </div>
              <div style={{ fontSize:10, letterSpacing:".18em", textTransform:"uppercase", color:"var(--bs-cream-dim)" }}>
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ===== MARQUEE ===== */}
      <div className="bs-marquee-wrap">
        <div className="bs-marquee-track">
          {[...marqueeItems, ...marqueeItems, ...marqueeItems, ...marqueeItems].map((item, i) => (
            <div key={i} className="bs-marquee-item">
              <span style={{ width:4, height:4, borderRadius:"50%", background:"var(--bs-gold-lt)", flexShrink:0, display:"inline-block" }} />
              {item}
            </div>
          ))}
        </div>
      </div>

      {/* ===== FEATURED PRODUCTS ===== */}
      <div className="bs-section">
        <div style={{ textAlign:"center", marginBottom:64 }}>
          <div className="bs-section-eyebrow">Featured Collection</div>
          <h2 style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:"clamp(36px,4vw,58px)", fontWeight:300, color:"var(--bs-cream)", lineHeight:1.15 }}>
            Discover Our <em style={{ fontStyle:"italic", color:"var(--bs-gold)" }}>Signature</em> Pieces
          </h2>
          <p style={{ marginTop:16, fontSize:14, fontWeight:300, color:"var(--bs-cream-dim)", lineHeight:1.8, maxWidth:520, margin:"16px auto 0" }}>
            Each piece individually crafted using the finest full-grain leather and traditional hand-stitching.
          </p>
        </div>

        {loading ? (
          <div style={{ textAlign:"center", padding:"60px 0", color:"var(--bs-cream-dim)" }}>
            <div style={{ width:36, height:36, border:"2px solid var(--bs-gold)", borderTopColor:"transparent", borderRadius:"50%", animation:"spin .8s linear infinite", margin:"0 auto 16px" }} />
            <p>Loading products…</p>
          </div>
        ) : error ? (
          <div style={{ textAlign:"center", padding:"60px 0", color:"var(--bs-cream-dim)" }}>
            <p>{error}</p>
          </div>
        ) : featuredProducts.length === 0 ? (
          <div style={{ textAlign:"center", padding:"60px 0", color:"var(--bs-cream-dim)" }}>
            <p>No products available yet. Add products in the admin panel with "Show on Website" enabled.</p>
          </div>
        ) : (
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:28 }} className="products-grid-home">
            {featuredProducts.map((p) => (
              <ProductCard key={p.id} {...p} />
            ))}
          </div>
        )}

        <div style={{ textAlign:"center", marginTop:48 }}>
          <Link to="/products" className="bs-btn-primary">View All Products</Link>
        </div>
      </div>

      {/* ===== CRAFT SECTION ===== */}
      <div style={{ background:"var(--bs-mid)", borderTop:"1px solid var(--bs-border)", borderBottom:"1px solid var(--bs-border)" }}>
        <div className="bs-section">
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:80, alignItems:"center" }} className="craft-grid">
            {/* Real artisan image */}
            <div className="reveal" style={{ borderRadius:24, overflow:"hidden", border:"1px solid var(--bs-border)" }}>
              <img
                src={CRAFT_IMG}
                alt="Leather artisan at work"
                style={{ width:"100%", height:"100%", objectFit:"cover", minHeight:400, display:"block" }}
                loading="lazy"
              />
            </div>

            <div className="reveal reveal-delay-1">
              <div style={{ fontSize:10, letterSpacing:".25em", textTransform:"uppercase", color:"var(--bs-gold)", marginBottom:16, display:"flex", alignItems:"center", gap:16 }}>
                <span style={{ width:32, height:1, background:"var(--bs-gold-dim)", display:"inline-block" }} />
                The Craft
              </div>
              <h2 style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:"clamp(36px,4vw,56px)", fontWeight:300, color:"var(--bs-cream)", lineHeight:1.15, marginBottom:32 }}>
                Where Tradition Meets <em style={{ fontStyle:"italic", color:"var(--bs-gold)" }}>Excellence</em>
              </h2>
              <div style={{ display:"flex", flexDirection:"column", gap:28 }}>
                {[
                  { icon:"🐄", title:"Premium Full-Grain Leather", desc:"We source only the finest full-grain leather from sustainable tanneries, ensuring each hide develops a beautiful patina." },
                  { icon:"🧵", title:"Traditional Saddle Stitching", desc:"Every seam is hand-stitched using the centuries-old saddle stitch technique, stronger and more durable than machine stitching." },
                  { icon:"✍️", title:"Custom Engravings", desc:"Personalize your piece with hand-engraved initials or messages, making every item uniquely yours." },
                ].map((feat) => (
                  <div key={feat.title} style={{ display:"flex", gap:20, alignItems:"flex-start" }}>
                    <div style={{
                      width:50, height:50, minWidth:50, background:"var(--bs-card)",
                      border:"1px solid var(--bs-border)", borderRadius:14,
                      display:"flex", alignItems:"center", justifyContent:"center", fontSize:22,
                    }}>
                      {feat.icon}
                    </div>
                    <div>
                      <h4 style={{ fontSize:14, fontWeight:500, color:"var(--bs-cream)", marginBottom:5 }}>{feat.title}</h4>
                      <p style={{ fontSize:12, color:"var(--bs-cream-dim)", lineHeight:1.75 }}>{feat.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ===== TESTIMONIAL ===== */}
      <div className="testimonial-section" style={{ background:"var(--bs-ink)", borderTop:"1px solid var(--bs-border-dark)", borderBottom:"1px solid var(--bs-border-dark)", textAlign:"center", padding:"90px 60px" }}>
        <div className="reveal">
          <p style={{
            fontFamily:'"Cormorant Garamond",serif',
            fontSize:"clamp(20px,2.6vw,34px)", fontWeight:300, fontStyle:"italic",
            color:"var(--bs-on-dark)", maxWidth:860, margin:"0 auto 28px", lineHeight:1.65,
          }}>
            "We craft more than products—we shape companions for your journey. Through triumph and turbulence, they stand beside you, bearing a share of your burdens while holding your world together. And as time leaves its mark, they don't fade—they evolve, deepening in character, just like the bond you build with them, growing stronger with every passing chapter."
          </p>
          <p style={{ fontSize:11, letterSpacing:".22em", textTransform:"uppercase", color:"var(--bs-gold-lt)" }}>
            — Vihanga Jayamanne (Crafter)
          </p>
          <div style={{ display:"flex", gap:20, justifyContent:"center", flexWrap:"wrap", marginTop:48 }}>
            <Link to="/products" className="bs-btn-primary">Shop All Products</Link>
            <Link to="/about" className="bs-btn-outline" style={{ color:"var(--bs-on-dark)", borderColor:"rgba(243,239,226,0.45)" }}>Our Story</Link>
          </div>
        </div>
      </div>

      <Footer />

      <style>{`
        @media (max-width:768px) {
          .stats-grid { grid-template-columns:repeat(2,1fr) !important; }
          .products-grid-home { grid-template-columns:1fr !important; }
          .craft-grid { grid-template-columns:1fr !important; gap:36px !important; }
        }
        @media (max-width:480px) {
          .products-grid-home { grid-template-columns:1fr !important; gap:16px !important; }
          .stats-grid { gap:0 !important; }
        }
      `}</style>
    </div>
  );
};

export default Index;
