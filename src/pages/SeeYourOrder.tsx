import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getOrderByNumber } from "@/lib/orderService";
import { supabase } from "@/integrations/supabase/client";
import { Search, CheckCircle2, Circle, ImageIcon, X } from "lucide-react";

interface Milestone {
  id: string;
  milestone_name: string;
  milestone_order: number;
  is_completed: boolean;
  completed_at: string | null;
}

interface OrderImage {
  id: string;
  image_url: string;
  sort_order: number;
}

const SeeYourOrder = () => {
  const [orderNumber, setOrderNumber] = useState("");
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [orderImages, setOrderImages] = useState<OrderImage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = orderNumber.trim();
    if (!trimmed) { setError("Please enter your order number."); return; }
    setError("");
    setMilestones([]);
    setOrderImages([]);
    setSearched(false);
    setIsLoading(true);
    try {
      const order = await getOrderByNumber(trimmed);
      if (!order) { setError("Order not found. Please check your order number."); setIsLoading(false); return; }

      const [{ data: ms }, { data: imgs }] = await Promise.all([
        supabase.from("order_milestones" as any).select("*").eq("order_id", order.id).order("milestone_order"),
        supabase.from("order_images" as any).select("*").eq("order_id", order.id).order("sort_order", { ascending: true }).limit(8),
      ]);

      setMilestones((ms || []) as Milestone[]);
      setOrderImages((imgs || []) as OrderImage[]);
      setSearched(true);

      if (!(ms || []).length && !(imgs || []).length) {
        setError("No information available for this order yet. Check back later.");
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ minHeight:"100vh", background:"var(--bs-deep)" }}>
      <Navbar />
      <div style={{ paddingTop:"var(--bs-nav-h)" }}>

        {/* Page */}
        <div style={{
          minHeight:"calc(100vh - var(--bs-nav-h))",
          display:"flex", flexDirection:"column", alignItems:"center",
          justifyContent:"center", padding:"80px 40px",
          background:"radial-gradient(ellipse 60% 50% at 50% 40%,rgba(201,168,76,0.05) 0%,transparent 70%)",
        }} className="order-page-inner">
          <div className="bs-section-eyebrow" style={{ marginBottom:16 }}>Order Tracking</div>
          <h1 style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:"clamp(42px,6vw,80px)", fontWeight:300, color:"var(--bs-cream)", marginBottom:12, textAlign:"center" }}>
            See Your Order
          </h1>
          <p style={{ fontSize:14, color:"var(--bs-cream-dim)", maxWidth:480, margin:"0 auto 48px", lineHeight:1.85, textAlign:"center", fontWeight:300 }}>
            Enter your order number to track the crafting progress and see photos of your bespoke leather goods.
          </p>

          {/* Search Box */}
          <div style={{
            background:"var(--bs-card)", border:"1px solid var(--bs-border)",
            borderRadius:20, padding:"48px 56px",
            maxWidth:560, width:"100%",
          }} className="order-box order-search-box">
            <form onSubmit={handleSearch} className="order-search-form" style={{ display:"flex", gap:12 }}>
              <input
                className="bs-form-input"
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                placeholder="Enter your order number"
                style={{ flex:1 }}
              />
              <button type="submit" disabled={isLoading} className="bs-btn-primary" style={{ padding:"13px 22px", fontSize:12 }}>
                {isLoading ? (
                  <div style={{ width:16, height:16, border:"2px solid var(--bs-deep)", borderTopColor:"transparent", borderRadius:"50%", animation:"spin .8s linear infinite" }} />
                ) : (
                  <Search size={16} />
                )}
              </button>
            </form>

            {error && (
              <div style={{ marginTop:20, padding:"14px 18px", background:"rgba(201,168,76,0.06)", border:"1px solid var(--bs-border)", borderRadius:12, fontSize:13, color:"var(--bs-cream-dim)", lineHeight:1.7 }}>
                {error}
              </div>
            )}
          </div>

          {/* Results */}
          {searched && (milestones.length > 0 || orderImages.length > 0) && (
            <div style={{ maxWidth:760, width:"100%", marginTop:48, display:"flex", flexDirection:"column", gap:28 }}>

              {/* Milestones */}
              {milestones.length > 0 && (
                <div className="order-result-card" style={{ background:"var(--bs-card)", border:"1px solid var(--bs-border)", borderRadius:20, padding:"36px 40px" }}>
                  <h2 style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:28, fontWeight:500, color:"var(--bs-cream)", marginBottom:24 }}>
                    Crafting Progress
                  </h2>
                  <div style={{ display:"flex", flexDirection:"column", gap:4 }}>
                    {milestones.map((m) => (
                      <div key={m.id} className="bs-milestone">
                        <div style={{ flexShrink:0, marginTop:2 }}>
                          {m.is_completed ? (
                            <CheckCircle2 size={20} style={{ color:"var(--bs-gold)" }} />
                          ) : (
                            <Circle size={20} style={{ color:"var(--bs-cream-dim)", opacity:.4 }} />
                          )}
                        </div>
                        <div>
                          <p style={{ fontSize:14, fontWeight:500, color: m.is_completed ? "var(--bs-gold)" : "var(--bs-cream)" }}>
                            {m.milestone_name}
                          </p>
                          {m.is_completed && m.completed_at ? (
                            <p style={{ fontSize:11, color:"var(--bs-cream-dim)", marginTop:2 }}>
                              Completed {new Date(m.completed_at).toLocaleDateString("en-GB", { day:"numeric", month:"long", year:"numeric" })}
                            </p>
                          ) : !m.is_completed ? (
                            <p style={{ fontSize:11, color:"var(--bs-cream-dim)", marginTop:2, opacity:.6 }}>In progress…</p>
                          ) : null}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Photos */}
              {orderImages.length > 0 && (
                <div className="order-result-card" style={{ background:"var(--bs-card)", border:"1px solid var(--bs-border)", borderRadius:20, padding:"36px 40px" }}>
                  <h2 style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:28, fontWeight:500, color:"var(--bs-cream)", marginBottom:24 }}>
                    Crafting Photos
                  </h2>
                  <div className="order-photos-grid" style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:12 }}>
                    {orderImages.map((img, i) => (
                      <button
                        key={img.id}
                        onClick={() => setSelectedImage(img.image_url)}
                        style={{
                          aspectRatio:"1/1", borderRadius:10, overflow:"hidden",
                          border:"2px solid var(--bs-border)", padding:0, cursor:"pointer",
                          transition:"all var(--bs-t)",
                        }}
                        onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor="var(--bs-gold)"; }}
                        onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor="var(--bs-border)"; }}
                      >
                        <img
                          src={img.image_url}
                          alt={`Photo ${i + 1}`}
                          style={{ width:"100%", height:"100%", objectFit:"cover" }}
                          loading="lazy"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <Footer />

      {/* Lightbox */}
      {selectedImage && (
        <div
          onClick={() => setSelectedImage(null)}
          style={{
            position:"fixed", inset:0, background:"rgba(0,0,0,0.92)",
            zIndex:999, display:"flex", alignItems:"center", justifyContent:"center",
            cursor:"pointer",
          }}
        >
          <button
            onClick={() => setSelectedImage(null)}
            style={{
              position:"absolute", top:24, right:24, background:"none", border:"none",
              color:"white", cursor:"pointer",
            }}
          >
            <X size={28} />
          </button>
          <img
            src={selectedImage}
            alt="Full size"
            style={{ maxWidth:"90vw", maxHeight:"90vh", objectFit:"contain", borderRadius:8 }}
          />
        </div>
      )}

      <style>{`
        @media (max-width:640px) {
          .order-box { padding:28px 20px !important; }
          .order-search-form { flex-direction:column !important; }
          .order-search-form button { width:100% !important; justify-content:center !important; }
          .order-page-inner { padding:48px 16px !important; }
        }
      `}</style>
    </div>
  );
};

export default SeeYourOrder;
