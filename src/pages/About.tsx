import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

import artisanImg from "@/assets/pexels-cottonbro-6653219.jpg";
import leatherImg from "@/assets/pexels-vlada-karpovich-4452639.jpg";
const ARTISAN_IMG = artisanImg;
const LEATHER_IMG = leatherImg;

type Tab = "story" | "leather";

const About = () => {
  const [activeTab, setActiveTab] = useState<Tab>("story");

  return (
    <div style={{ minHeight:"100vh", background:"var(--bs-deep)" }}>
      <Navbar />
      <div style={{ paddingTop:"var(--bs-nav-h)" }}>

        {/* Page Hero */}
        <div className="bs-page-hero">
          <div className="bs-section-eyebrow">Who We Are</div>
          <h1 style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:"clamp(48px,6vw,80px)", fontWeight:300, color:"var(--bs-cream)", marginBottom:16 }}>
            About Bumble Studio
          </h1>
          <p style={{ fontSize:14, color:"var(--bs-cream-dim)", fontWeight:300, maxWidth:520, margin:"0 auto", lineHeight:1.85 }}>
            A legacy of craftsmanship, quality, and dedication to creating leather goods that stand the test of time.
          </p>
        </div>

        {/* Tabs */}
        <div className="about-tab-bar" style={{
          display:"flex", justifyContent:"center", gap:0,
          borderBottom:"1px solid var(--bs-border)", padding:"0 60px",
          background:"var(--bs-forest)",
        }}>
          {(["story", "leather"] as Tab[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                padding:"14px 32px",
                fontSize:11, letterSpacing:".15em", textTransform:"uppercase",
                color: activeTab === tab ? "var(--bs-gold)" : "var(--bs-cream-dim)",
                background:"none", border:"none",
                fontFamily:'"Jost",sans-serif',
                borderBottom: activeTab === tab ? "2px solid var(--bs-gold)" : "2px solid transparent",
                cursor:"pointer", marginBottom:-1,
                transition:"all var(--bs-t)",
              }}
            >
              {tab === "story" ? "Our Story" : "About Leather"}
            </button>
          ))}
        </div>

        {/* Story Tab */}
        {activeTab === "story" && (
          <div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:80, padding:"80px 60px", maxWidth:1300, margin:"0 auto", alignItems:"start" }} className="about-grid about-story-outer">
              <div>
                <h2 style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:"clamp(38px,4vw,60px)", fontWeight:300, color:"var(--bs-cream)", lineHeight:1.1, marginBottom:32 }}>
                  Crafting <em style={{ fontStyle:"italic", color:"var(--bs-gold)" }}>Timeless</em> Pieces
                </h2>
                <p style={{ fontSize:14, color:"var(--bs-cream-dim)", lineHeight:1.9, marginBottom:20, fontWeight:300 }}>
                  The Bumble Studio was born from a simple belief: that quality craftsmanship never goes out of style. 
                  For over three decades, we've been creating leather goods using traditional techniques passed down 
                  through generations of skilled artisans.
                </p>
                <p style={{ fontSize:14, color:"var(--bs-cream-dim)", lineHeight:1.9, marginBottom:20, fontWeight:300 }}>
                  Our workshop combines old-world methods with modern quality standards to create pieces that truly 
                  stand the test of time. Every product that leaves our workshop is a testament to meticulous 
                  attention to detail.
                </p>
                <p style={{ fontSize:14, color:"var(--bs-cream-dim)", lineHeight:1.9, marginBottom:20, fontWeight:300 }}>
                  We're committed to sustainable and ethical production. Our leather is sourced from tanneries that 
                  meet strict environmental standards, and we minimize waste through careful planning and utilization 
                  of every piece of material.
                </p>
              </div>
              <div style={{ borderRadius:24, overflow:"hidden", border:"1px solid var(--bs-border)", aspectRatio:"4/3" }}>
                <img
                  src={ARTISAN_IMG}
                  alt="Leather artisan crafting"
                  style={{ width:"100%", height:"100%", objectFit:"cover", display:"block" }}
                  loading="lazy"
                />
              </div>
            </div>

            {/* Values */}
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20, padding:"0 60px 80px", maxWidth:1300, margin:"0 auto" }} className="values-grid about-values-outer">
              {[
                { title:"Founded on Tradition", text:"Three decades of leather craftsmanship using time-honored techniques passed down through generations of skilled artisans." },
                { title:"Handcrafted Excellence", text:"Every piece is hand-cut, hand-stitched with traditional saddle-stitching, developing a unique patina over time." },
                { title:"Sustainable Practices", text:"We source leather from environmentally responsible tanneries and minimize waste at every stage of production." },
                { title:"Custom Creations", text:"Personalize your piece with hand-engraved initials, custom sizing, or bespoke design requests — we bring your vision to life." },
              ].map((v) => (
                <div key={v.title} style={{
                  background:"var(--bs-card)", border:"1px solid var(--bs-border)",
                  borderRadius:"var(--bs-radius)", padding:32, transition:"all var(--bs-t)",
                }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor="rgba(201,168,76,0.3)"; (e.currentTarget as HTMLElement).style.transform="translateY(-4px)"; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor="var(--bs-border)"; (e.currentTarget as HTMLElement).style.transform="translateY(0)"; }}
                >
                  <h3 style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:24, fontWeight:500, color:"var(--bs-cream)", marginBottom:12 }}>
                    {v.title}
                  </h3>
                  <p style={{ fontSize:13, color:"var(--bs-cream-dim)", lineHeight:1.8 }}>{v.text}</p>
                </div>
              ))}
            </div>

            {/* Quote */}
            <div className="about-quote-outer" style={{
              background:"var(--bs-mid)", borderTop:"1px solid var(--bs-border)", borderBottom:"1px solid var(--bs-border)",
              padding:"90px 60px", textAlign:"center",
            }}>
              <blockquote style={{
                fontFamily:'"Cormorant Garamond",serif',
                fontSize:"clamp(20px,2.5vw,32px)", fontWeight:300, fontStyle:"italic",
                color:"var(--bs-cream)", maxWidth:720, margin:"0 auto 24px", lineHeight:1.6,
              }}>
                "We craft more than products—we shape companions for your journey. Through triumph and turbulence, they stand beside you, bearing a share of your burdens while holding your world together. And as time leaves its mark, they don't fade—they evolve, deepening in character, just like the bond you build with them, growing stronger with every passing chapter."
              </blockquote>
              <p style={{ fontSize:11, letterSpacing:".22em", textTransform:"uppercase", color:"var(--bs-gold)" }}>
                — Vihanga Jayamanne (Crafter)
              </p>
            </div>
          </div>
        )}

        {/* Leather Tab */}
        {activeTab === "leather" && (
          <div style={{ padding:"60px 60px 80px", maxWidth:1300, margin:"0 auto" }} className="leather-content-wrap">

            {/* Intro with image */}
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:72, alignItems:"center", marginBottom:72 }} className="about-grid leather-intro-grid">
              <div>
                <div style={{ display:"inline-block", border:"1px solid var(--bs-border)", borderRadius:50, padding:"6px 22px", fontSize:10, letterSpacing:".22em", textTransform:"uppercase", color:"var(--bs-gold)", marginBottom:24 }}>
                  🐄 About Leather
                </div>
                <h2 style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:"clamp(34px,4vw,56px)", fontWeight:300, color:"var(--bs-cream)", lineHeight:1.1, marginBottom:24 }}>
                  A Natural Material,<br /><em style={{ fontStyle:"italic", color:"var(--bs-gold)" }}>Responsibly Used</em>
                </h2>
                <p style={{ fontSize:14, color:"var(--bs-cream-dim)", lineHeight:1.95, marginBottom:16, fontWeight:300 }}>
                  Leather is a natural material made from animal hides, most commonly cowhide. It is a by-product of the meat industry — the hides are preserved and transformed instead of going to waste.
                </p>
                <p style={{ fontSize:14, color:"var(--bs-cream-dim)", lineHeight:1.95, fontWeight:300 }}>
                  Rather than being discarded, these hides are processed into durable, long-lasting materials used to create high-quality products. This makes leather both practical and sustainable when used responsibly.
                </p>
              </div>
              <div style={{ borderRadius:24, overflow:"hidden", border:"1px solid var(--bs-border)", aspectRatio:"16/9" }}>
                <img src={LEATHER_IMG} alt="Premium leather hides" style={{ width:"100%", height:"100%", objectFit:"cover", display:"block" }} loading="lazy" />
              </div>
            </div>

            {/* Tanning Methods */}
            <div style={{ marginBottom:64 }}>
              <div style={{ display:"flex", alignItems:"center", gap:16, marginBottom:32 }}>
                <span style={{ fontSize:22 }}>🌿</span>
                <h2 style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:"clamp(28px,3vw,44px)", fontWeight:300, color:"var(--bs-cream)" }}>
                  How Leather Is Made
                </h2>
              </div>
              <p style={{ fontSize:14, color:"var(--bs-cream-dim)", lineHeight:1.9, marginBottom:28, maxWidth:760 }}>
                Hides are collected after meat processing and immediately preserved to prevent decomposition. <strong style={{ color:"var(--bs-cream)" }}>Tanning</strong> then transforms raw hides into usable leather. There are two main methods:
              </p>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20 }} className="leather-types-grid">
                {[
                  { icon:"🌱", title:"Vegetable Tanning", desc:"Uses natural plant extracts. Produces firm leather that develops a rich character over time. Traditional, eco-friendly, and long-lasting.", highlight:true },
                  { icon:"⚗️", title:"Chrome Tanning", desc:"Uses mineral-based solutions. Produces softer, more flexible leather that is widely used in modern products.", highlight:false },
                ].map((card) => (
                  <div key={card.title} style={{ background: card.highlight ? "rgba(201,168,76,0.06)" : "var(--bs-card)", border:`1px solid ${card.highlight ? "rgba(201,168,76,0.25)" : "var(--bs-border)"}`, borderRadius:16, padding:32, transition:"all var(--bs-t)" }}
                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor="rgba(201,168,76,0.4)"; (e.currentTarget as HTMLElement).style.transform="translateY(-3px)"; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor=card.highlight ? "rgba(201,168,76,0.25)" : "var(--bs-border)"; (e.currentTarget as HTMLElement).style.transform="translateY(0)"; }}
                  >
                    <div style={{ fontSize:28, marginBottom:14 }}>{card.icon}</div>
                    <h3 style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:24, fontWeight:500, color:"var(--bs-cream)", marginBottom:10 }}>{card.title}</h3>
                    <p style={{ fontSize:13, color:"var(--bs-cream-dim)", lineHeight:1.85 }}>{card.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Quality Grades */}
            <div style={{ marginBottom:64 }}>
              <div style={{ display:"flex", alignItems:"center", gap:16, marginBottom:32 }}>
                <span style={{ fontSize:22 }}>🏆</span>
                <h2 style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:"clamp(28px,3vw,44px)", fontWeight:300, color:"var(--bs-cream)" }}>
                  Leather Quality & Grades
                </h2>
              </div>
              <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:16 }} className="grades-grid">
                {[
                  { num:"1", title:"Full Grain", badge:"Best", desc:"Natural texture, maximum durability. Ages beautifully with rich patina over time." },
                  { num:"2", title:"Top Grain", badge:"Great", desc:"Refined for a smoother appearance while maintaining strength and quality." },
                  { num:"3", title:"Genuine Leather", badge:"Good", desc:"Made from lower layers. More processed and more affordable." },
                  { num:"4", title:"Bonded Leather", badge:"Basic", desc:"Made from leather scraps and fibres. Lower durability than other types." },
                ].map((g, i) => (
                  <div key={g.title} style={{ background:"var(--bs-card)", border:"1px solid var(--bs-border)", borderRadius:16, padding:24, transition:"all var(--bs-t)", opacity: i === 0 ? 1 : 0.7 + i * 0.05 }}
                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.opacity="1"; (e.currentTarget as HTMLElement).style.borderColor="rgba(201,168,76,0.3)"; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.opacity=String(i === 0 ? 1 : 0.7 + i * 0.05); (e.currentTarget as HTMLElement).style.borderColor="var(--bs-border)"; }}
                  >
                    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
                      <span style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:40, fontWeight:300, color:"var(--bs-gold)", opacity:.3, lineHeight:1 }}>0{g.num}</span>
                      <span style={{ fontSize:9, letterSpacing:".12em", textTransform:"uppercase", color: i === 0 ? "var(--bs-gold)" : "var(--bs-cream-dim)", border:"1px solid var(--bs-border)", borderRadius:50, padding:"3px 10px" }}>{g.badge}</span>
                    </div>
                    <h4 style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:20, fontWeight:500, color:"var(--bs-cream)", marginBottom:8 }}>{g.title}</h4>
                    <p style={{ fontSize:12, color:"var(--bs-cream-dim)", lineHeight:1.8 }}>{g.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Craftsmanship Process */}
            <div style={{ marginBottom:64 }}>
              <div style={{ display:"flex", alignItems:"center", gap:16, marginBottom:32 }}>
                <span style={{ fontSize:22 }}>🧵</span>
                <h2 style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:"clamp(28px,3vw,44px)", fontWeight:300, color:"var(--bs-cream)" }}>
                  Our Craftsmanship Process
                </h2>
              </div>
              <p style={{ fontSize:14, color:"var(--bs-cream-dim)", lineHeight:1.9, marginBottom:28, maxWidth:700 }}>
                Every leather product goes through a careful, hands-on process to ensure durability, functionality, and a refined finish.
              </p>
              <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:16 }} className="process-grid">
                {[
                  { num:"01", title:"Hide Selection", desc:"Choosing the right quality, thickness, and grain for each product." },
                  { num:"02", title:"Designing", desc:"Creating precise patterns to maximise material and maintain quality." },
                  { num:"03", title:"Cutting", desc:"Accurate cutting to preserve grain direction and minimise waste." },
                  { num:"04", title:"Stitching", desc:"Strong and durable assembly using quality hand-stitching techniques." },
                  { num:"05", title:"Burnishing", desc:"Smoothing and sealing edges for a clean, professional finish." },
                  { num:"06", title:"Conditioning", desc:"Applying oils and waxes to protect and enhance the leather's life." },
                ].map((step) => (
                  <div key={step.num} style={{ background:"var(--bs-card)", border:"1px solid var(--bs-border)", borderRadius:16, padding:28, transition:"all var(--bs-t)" }}
                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor="rgba(201,168,76,0.3)"; (e.currentTarget as HTMLElement).style.transform="translateY(-4px)"; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor="var(--bs-border)"; (e.currentTarget as HTMLElement).style.transform="translateY(0)"; }}
                  >
                    <div style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:46, fontWeight:300, color:"var(--bs-gold)", opacity:.3, lineHeight:1, marginBottom:10 }}>{step.num}</div>
                    <h4 style={{ fontSize:14, fontWeight:500, color:"var(--bs-cream)", marginBottom:8 }}>{step.title}</h4>
                    <p style={{ fontSize:12, color:"var(--bs-cream-dim)", lineHeight:1.8 }}>{step.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Patina + Usage */}
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:24, marginBottom:64 }} className="leather-types-grid">
              {/* Patina */}
              <div style={{ background:"var(--bs-mid)", border:"1px solid var(--bs-border)", borderRadius:20, padding:40 }}>
                <div style={{ fontSize:28, marginBottom:16 }}>⏳</div>
                <h3 style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:28, fontWeight:300, color:"var(--bs-cream)", marginBottom:16 }}>
                  Why Leather Ages <em style={{ fontStyle:"italic", color:"var(--bs-gold)" }}>Beautifully</em>
                </h3>
                <p style={{ fontSize:13, color:"var(--bs-cream-dim)", lineHeight:1.9, marginBottom:16 }}>
                  Leather is a living material that reacts to use and environment. Over time, the colour deepens, texture becomes richer, and natural marks blend into the surface.
                </p>
                <p style={{ fontSize:13, color:"var(--bs-cream-dim)", lineHeight:1.9 }}>
                  This process, known as <strong style={{ color:"var(--bs-gold)" }}>patina</strong>, makes every product unique to its owner.
                </p>
              </div>

              {/* Usage */}
              <div style={{ background:"var(--bs-mid)", border:"1px solid var(--bs-border)", borderRadius:20, padding:40 }}>
                <div style={{ fontSize:28, marginBottom:16 }}>👜</div>
                <h3 style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:28, fontWeight:300, color:"var(--bs-cream)", marginBottom:16 }}>
                  Leather Selection by <em style={{ fontStyle:"italic", color:"var(--bs-gold)" }}>Product</em>
                </h3>
                <ul style={{ listStyle:"none", display:"flex", flexDirection:"column", gap:12 }}>
                  {[
                    { item:"Belts & bags", note:"Thicker leather for structure and durability" },
                    { item:"Wallets & accessories", note:"Medium-weight for everyday flexibility" },
                    { item:"Linings & interiors", note:"Softer leather for comfort and movement" },
                  ].map((row) => (
                    <li key={row.item} style={{ display:"flex", gap:10, alignItems:"flex-start" }}>
                      <span style={{ color:"var(--bs-gold)", fontSize:16, marginTop:1 }}>—</span>
                      <div>
                        <strong style={{ fontSize:13, color:"var(--bs-cream)", display:"block" }}>{row.item}</strong>
                        <span style={{ fontSize:12, color:"var(--bs-cream-dim)" }}>{row.note}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Commitment */}
            <div style={{ background:"linear-gradient(135deg,var(--bs-card),rgba(201,168,76,0.05))", border:"1px solid rgba(201,168,76,0.2)", borderRadius:24, padding:56, textAlign:"center" }}>
              <div style={{ fontSize:32, marginBottom:16 }}>🐝</div>
              <h3 style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:"clamp(28px,3vw,42px)", fontWeight:300, color:"var(--bs-cream)", marginBottom:20 }}>
                Our <em style={{ fontStyle:"italic", color:"var(--bs-gold)" }}>Commitment</em>
              </h3>
              <p style={{ fontSize:14, color:"var(--bs-cream-dim)", lineHeight:1.9, maxWidth:640, margin:"0 auto 24px" }}>
                We believe in using leather responsibly and respectfully.
              </p>
              <div style={{ display:"flex", justifyContent:"center", gap:32, flexWrap:"wrap" }}>
                {["Materials repurposed from waste", "Durability over disposability", "Products designed to last for years"].map((pt) => (
                  <div key={pt} style={{ display:"flex", alignItems:"center", gap:8, fontSize:13, color:"var(--bs-cream-dim)" }}>
                    <span style={{ width:6, height:6, borderRadius:"50%", background:"var(--bs-gold)", display:"inline-block", flexShrink:0 }} />
                    {pt}
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}
      </div>

      <Footer />

      <style>{`
        @media (max-width:900px) {
          .about-grid       { grid-template-columns:1fr !important; gap:36px !important; }
          .about-story-outer{ padding:48px 24px 0 !important; }
          .about-values-outer{ padding:0 24px 48px !important; }
          .about-quote-outer { padding:64px 24px !important; }
          .about-tab-bar    { padding:0 !important; justify-content:stretch !important; }
          .about-tab-bar button { flex:1; padding:14px 12px !important; font-size:10px !important; }
          .values-grid      { grid-template-columns:1fr !important; }
          .leather-types-grid{ grid-template-columns:1fr !important; }
          .process-grid     { grid-template-columns:1fr 1fr !important; }
          .grades-grid      { grid-template-columns:1fr 1fr !important; }
          .leather-content-wrap { padding:40px 20px 60px !important; }
          .leather-intro-grid{ gap:36px !important; }
        }
        @media (max-width:540px) {
          .grades-grid  { grid-template-columns:1fr !important; }
          .process-grid { grid-template-columns:1fr !important; }
          .about-story-outer { padding:36px 16px 0 !important; }
        }
      `}</style>
    </div>
  );
};

export default About;
