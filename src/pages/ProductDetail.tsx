import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { fetchProductById, fetchProductsByCategory } from "@/lib/productService";
import { Product, ProductHide } from "@/integrations/supabase/types";
import { ChevronLeft, ChevronRight, Tag, CheckCircle2, ShoppingBag } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import { useCart } from "@/contexts/CartContext";
import { PRODUCT_FEATURE_LABELS } from "@/lib/productConstants";

const MAX_HIDES = 3;

function leatherAttributeLines(hide: ProductHide): { label: string; value: string }[] {
  return [
    { label: "Type", value: hide.animalType },
    { label: "Grain", value: hide.leatherGrain || hide.hideType || "" },
    { label: "Finishing", value: hide.finishing },
    { label: "Origin", value: hide.country || "" },
  ].filter((row) => Boolean(row.value));
}

const PLACEHOLDER_MAP: Record<string, string> = {
  wallet:  "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80",
  bag:     "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80",
  belt:    "https://images.unsplash.com/photo-1584917865442-de89be371e6e?auto=format&fit=crop&w=800&q=80",
  default: "https://images.unsplash.com/photo-1547949003-9792a18a2601?auto=format&fit=crop&w=800&q=80",
};

function getDefaultImage(category?: string): string {
  const cat = (category || "").toLowerCase();
  if (cat.includes("wallet")) return PLACEHOLDER_MAP.wallet;
  if (cat.includes("bag")) return PLACEHOLDER_MAP.bag;
  if (cat.includes("belt")) return PLACEHOLDER_MAP.belt;
  return PLACEHOLDER_MAP.default;
}

function isValidImg(url: string | undefined | null): boolean {
  return !!(url && url.trim() && !url.includes("placeholder.svg"));
}

const ProductDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(null);
  const [selectedHideIds, setSelectedHideIds] = useState<string[]>([]);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError("");
    setSelectedImageIndex(0);
    setSelectedHideIds([]);

    fetchProductById(id).then(async (p) => {
      if (!p) { setError("Product not found."); setLoading(false); return; }
      setProduct(p);
      setSelectedVariantId(p.variants?.[0]?.id ?? null);
      setSelectedHideIds(p.availableHides?.[0] ? [p.availableHides[0].id] : []);
      setLoading(false);
      const related = await fetchProductsByCategory(p.category || "");
      setRelatedProducts(related.filter((r) => r.id !== p.id).slice(0, 3));
    }).catch((e) => {
      console.error(e);
      setError("Failed to load product. Please try again.");
      setLoading(false);
    });
  }, [id]);

  const allImages: string[] = product ? (() => {
    const imgs = [
      product.image,
      ...(product.additional_images || []),
      ...(product.variants?.flatMap((v) => [v.image, ...(v.additional_images || [])]) || []),
    ].filter(isValidImg) as string[];
    return imgs.length > 0 ? imgs.slice(0, 8) : [getDefaultImage(product.category)];
  })() : [];

  const selectedVariant = product?.variants?.find((v) => v.id === selectedVariantId);
  const displayPrice = selectedVariant ? selectedVariant.price : (product?.price || 0);
  const isOnSale = product?.isOnSale && !selectedVariant;
  const leatherRequired = (product?.availableHides || []).length > 0 && selectedHideIds.length === 0;

  const toggleHide = (hideId: string) => {
    setSelectedHideIds((prev) => {
      if (prev.includes(hideId)) return prev.filter((h) => h !== hideId);
      if (prev.length >= MAX_HIDES) return prev; // max 3
      return [...prev, hideId];
    });
  };

  const handleAddToCart = () => {
    if (!product) return;
    if ((product.availableHides || []).length > 0 && selectedHideIds.length === 0) {
      return;
    }

    const firstHide: ProductHide | undefined = (product.availableHides || []).find((h) =>
      selectedHideIds.includes(h.id)
    );

    addToCart({
      id: `${product.id}::${selectedVariantId || "base"}::${firstHide?.id || "nohide"}`,
      productId: product.id,
      variantId: selectedVariantId || null,
      selectedHideId: firstHide?.id || null,
      selectedHideName: firstHide?.hideName,
      selectedHideAnimalType: firstHide?.animalType,
      selectedHideFinishing: firstHide?.finishing,
      selectedHideLeatherGrain: firstHide?.leatherGrain ?? null,
      selectedHideCostPerProduct: 0,
      name: selectedVariant ? `${product.name} — ${selectedVariant.name}` : product.name,
      price: displayPrice,
      image: allImages[0] || product.image || "",
    });

    navigate("/cart");
  };

  if (loading) {
    return (
      <div style={{ minHeight:"100vh", background:"var(--bs-deep)" }}>
        <Navbar />
        <div style={{ paddingTop:"calc(var(--bs-nav-h) + 60px)", display:"flex", alignItems:"center", justifyContent:"center", minHeight:"60vh" }}>
          <div style={{ textAlign:"center", color:"var(--bs-cream-dim)" }}>
            <div style={{ width:40, height:40, border:"2px solid var(--bs-gold)", borderTopColor:"transparent", borderRadius:"50%", animation:"spin .8s linear infinite", margin:"0 auto 16px" }} />
            Loading product…
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div style={{ minHeight:"100vh", background:"var(--bs-deep)" }}>
        <Navbar />
        <div style={{ paddingTop:"var(--bs-nav-h)", textAlign:"center", padding:"120px 40px" }}>
          <h1 style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:48, fontWeight:300, color:"var(--bs-cream)", marginBottom:16 }}>
            {error || "Product Not Found"}
          </h1>
          <Link to="/products" className="bs-btn-primary">Back to Products</Link>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div style={{ minHeight:"100vh", background:"var(--bs-deep)" }}>
      <Navbar />
      <div style={{ paddingTop:"var(--bs-nav-h)" }}>

        {/* Breadcrumb */}
        <div style={{ padding:"20px 60px", maxWidth:1300, margin:"0 auto" }} className="breadcrumb-wrap">
          <div style={{ display:"flex", alignItems:"center", gap:8, fontSize:12, color:"var(--bs-cream-dim)" }}>
            <Link to="/" style={{ color:"var(--bs-cream-dim)", textDecoration:"none" }}>Home</Link>
            <span>/</span>
            <Link to="/products" style={{ color:"var(--bs-cream-dim)", textDecoration:"none" }}>Products</Link>
            <span>/</span>
            <span style={{ color:"var(--bs-gold)" }}>{product.name}</span>
          </div>
        </div>

        {/* Main */}
        <div style={{ padding:"0 60px 80px", maxWidth:1300, margin:"0 auto" }} className="product-detail-wrap">
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:64, alignItems:"start" }} className="product-detail-grid">

            {/* ── Images ── */}
            <div>
              <div style={{
                background:"var(--bs-card)", borderRadius:16,
                border:"1px solid var(--bs-border)", overflow:"hidden",
                aspectRatio:"1/1", position:"relative",
                display:"flex", alignItems:"center", justifyContent:"center",
              }}>
                <img
                  src={allImages[selectedImageIndex]}
                  alt={product.name}
                  style={{ width:"100%", height:"100%", objectFit:"cover" }}
                  onError={(e) => { e.currentTarget.src = getDefaultImage(product.category); }}
                />
                {allImages.length > 1 && (
                  <>
                    <button
                      onClick={() => setSelectedImageIndex((i) => (i - 1 + allImages.length) % allImages.length)}
                      style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)", background:"rgba(255,255,255,0.88)", border:"1px solid var(--bs-border)", borderRadius:"50%", width:36, height:36, display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", color:"var(--bs-cream)" }}
                    ><ChevronLeft size={16} /></button>
                    <button
                      onClick={() => setSelectedImageIndex((i) => (i + 1) % allImages.length)}
                      style={{ position:"absolute", right:12, top:"50%", transform:"translateY(-50%)", background:"rgba(255,255,255,0.88)", border:"1px solid var(--bs-border)", borderRadius:"50%", width:36, height:36, display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", color:"var(--bs-cream)" }}
                    ><ChevronRight size={16} /></button>
                  </>
                )}
              </div>

              {allImages.length > 1 && (
                <div style={{ display:"flex", gap:8, marginTop:12, flexWrap:"wrap" }}>
                  {allImages.map((img, i) => (
                    <button key={i} onClick={() => setSelectedImageIndex(i)}
                      style={{ width:68, height:68, borderRadius:8, overflow:"hidden", border:`2px solid ${selectedImageIndex === i ? "var(--bs-gold)" : "var(--bs-border)"}`, background:"var(--bs-card)", cursor:"pointer", padding:0, transition:"border-color var(--bs-t)" }}
                    >
                      <img src={img} alt="" style={{ width:"100%", height:"100%", objectFit:"cover" }}
                        onError={(e) => { e.currentTarget.src = getDefaultImage(product.category); }} />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* ── Info ── */}
            <div>
              {product.category && (
                <p style={{ fontSize:10, letterSpacing:".25em", textTransform:"uppercase", color:"var(--bs-gold)", marginBottom:12 }}>
                  {product.category}
                </p>
              )}

              <h1 style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:"clamp(28px,4vw,50px)", fontWeight:300, color:"var(--bs-cream)", marginBottom:16, lineHeight:1.1 }}>
                {product.name}
              </h1>

              {/* Price */}
              <div style={{ display:"flex", alignItems:"baseline", gap:12, marginBottom:12 }}>
                <span style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:36, fontWeight:300, color:"var(--bs-gold)" }}>
                  Rs {displayPrice.toLocaleString()}
                </span>
                {isOnSale && product.originalPrice && (
                  <span style={{ fontSize:18, color:"var(--bs-cream-dim)", textDecoration:"line-through" }}>
                    Rs {product.originalPrice.toLocaleString()}
                  </span>
                )}
                {isOnSale && (
                  <span style={{ background:"var(--bs-gold)", color:"var(--bs-deep)", fontSize:10, fontWeight:700, padding:"3px 10px", borderRadius:50 }}>SALE</span>
                )}
              </div>

              {product.description && (
                <p style={{ fontSize:14, color:"var(--bs-cream-dim)", lineHeight:1.9, marginBottom:24, fontWeight:300 }}>
                  {product.description}
                </p>
              )}

              {/* Variants */}
              {product.variants && product.variants.length > 0 && (
                <div style={{ marginBottom:20 }}>
                  <label style={{ display:"block", fontSize:10, letterSpacing:".16em", textTransform:"uppercase", color:"var(--bs-gold)", marginBottom:10 }}>
                    Select Variant
                  </label>
                  <div style={{ display:"flex", flexWrap:"wrap", gap:8 }}>
                    {product.variants.map((v) => (
                      <button key={v.id} onClick={() => { setSelectedVariantId(v.id); setSelectedImageIndex(0); }}
                        style={{ padding:"8px 18px", borderRadius:50, fontSize:13, border:`1px solid ${selectedVariantId === v.id ? "var(--bs-gold)" : "var(--bs-border)"}`, background: selectedVariantId === v.id ? "rgba(201,168,76,0.15)" : "transparent", color: selectedVariantId === v.id ? "var(--bs-gold)" : "var(--bs-cream-dim)", cursor:"pointer", transition:"all var(--bs-t)" }}
                      >
                        {v.name}
                        {v.price !== product.price && (
                          <span style={{ marginLeft:6, opacity:.7, fontSize:12 }}>Rs {v.price.toLocaleString()}</span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* ── Leather Hides ── */}
              {product.availableHides && product.availableHides.length > 0 && (
                <div style={{ marginBottom:28 }}>
                  <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:12 }}>
                    <label style={{ fontSize:10, letterSpacing:".16em", textTransform:"uppercase", color:"var(--bs-gold)" }}>
                      Choose Leather
                    </label>
                    <span style={{ fontSize:11, color:"var(--bs-cream-dim)" }}>
                      {selectedHideIds.length}/{MAX_HIDES} selected
                    </span>
                  </div>

                  <div style={{ display:"grid", gridTemplateColumns:"1fr", gap:10, maxHeight:420, overflowY:"auto", paddingRight:2 }}>
                    {product.availableHides.map((h) => {
                      const img = h.imageUrls?.[0];
                      const isSelected = selectedHideIds.includes(h.id);
                      const isDisabled = !isSelected && selectedHideIds.length >= MAX_HIDES;
                      const attributes = leatherAttributeLines(h);

                      return (
                        <button
                          key={h.id}
                          onClick={() => !isDisabled && toggleHide(h.id)}
                          style={{
                            display:"flex", alignItems:"stretch", gap:14,
                            padding:12, borderRadius:12, cursor: isDisabled ? "not-allowed" : "pointer",
                            textAlign:"left", opacity: isDisabled ? 0.4 : 1,
                            border:`1px solid ${isSelected ? "var(--bs-gold)" : "var(--bs-border)"}`,
                            background: isSelected ? "rgba(201,168,76,0.10)" : "transparent",
                            transition:"all var(--bs-t)",
                          }}
                        >
                          <div style={{ width:88, height:88, borderRadius:10, overflow:"hidden", flexShrink:0, background:"var(--bs-mid)", border:`1px solid ${isSelected ? "var(--bs-gold)" : "var(--bs-border)"}` }}>
                            {img ? (
                              <img src={img} alt={h.hideName} style={{ width:"100%", height:"100%", objectFit:"cover" }} />
                            ) : (
                              <div style={{ width:"100%", height:"100%", display:"flex", alignItems:"center", justifyContent:"center", fontSize:22 }}>🐄</div>
                            )}
                          </div>

                          <div style={{ flex:1, minWidth:0 }}>
                            <div style={{ fontSize:15, fontWeight:500, color: isSelected ? "var(--bs-gold)" : "var(--bs-cream)", marginBottom:6 }}>
                              {h.hideName}
                            </div>
                            {attributes.map((row) => (
                              <div key={row.label} style={{ fontSize:12, color:"var(--bs-cream-dim)", lineHeight:1.55, display:"flex", gap:6 }}>
                                <span style={{ color:"var(--bs-gold-dim)", minWidth:68 }}>{row.label}</span>
                                <span>{row.value}</span>
                              </div>
                            ))}
                            {h.notes && (
                              <p style={{ fontSize:11, color:"var(--bs-cream-dim)", marginTop:6, lineHeight:1.5 }}>
                                {h.notes}
                              </p>
                            )}
                          </div>

                          <div style={{
                            width:22, height:22, borderRadius:6, flexShrink:0, alignSelf:"center",
                            border:`2px solid ${isSelected ? "var(--bs-gold)" : "var(--bs-border)"}`,
                            background: isSelected ? "var(--bs-gold)" : "transparent",
                            display:"flex", alignItems:"center", justifyContent:"center",
                            transition:"all var(--bs-t)",
                          }}>
                            {isSelected && (
                              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                                <path d="M2 6l3 3 5-5" stroke="var(--bs-deep)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                              </svg>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {selectedHideIds.length === 0 && (
                    <p style={{ fontSize:11, color:"#b45353", marginTop:8 }}>
                      Please choose a leather before adding this product to your cart.
                    </p>
                  )}
                </div>
              )}

              {/* ── Action Button ── */}
              <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
                <button
                  onClick={handleAddToCart}
                  className="bs-btn-primary"
                  disabled={leatherRequired}
                  style={{
                    width:"100%", justifyContent:"center", gap:10, padding:"16px 28px", fontSize:14, letterSpacing:".1em",
                    opacity: leatherRequired ? 0.5 : 1,
                    cursor: leatherRequired ? "not-allowed" : "pointer",
                  }}
                >
                  <ShoppingBag size={18} />
                  Add to Cart
                </button>
              </div>
              <p style={{ fontSize:11, color:"var(--bs-cream-dim)", textAlign:"center", marginTop:10, lineHeight:1.7 }}>
                Review your cart, then confirm the order with the crafter after depositing to the bank.
              </p>

              {product.productFeatures?.aboutThisProduct && (
                <div style={{ paddingTop:24, marginTop:24, borderTop:"1px solid var(--bs-border)" }}>
                  <h3 style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:22, fontWeight:500, color:"var(--bs-cream)", marginBottom:12 }}>
                    About this Product
                  </h3>
                  <p style={{ fontSize:14, color:"var(--bs-cream-dim)", lineHeight:1.9, fontWeight:300, whiteSpace:"pre-wrap" }}>
                    {product.productFeatures.aboutThisProduct}
                  </p>
                </div>
              )}

              {PRODUCT_FEATURE_LABELS.some((field) => product.productFeatures?.[field.key]) && (
                <div style={{ paddingTop:24, marginTop:24, borderTop:"1px solid var(--bs-border)" }}>
                  <h3 style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:22, fontWeight:500, color:"var(--bs-cream)", marginBottom:16 }}>
                    Product Properties
                  </h3>
                  <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
                    {PRODUCT_FEATURE_LABELS.map((field) => {
                      const value = product.productFeatures?.[field.key];
                      if (!value) return null;
                      return (
                        <div key={field.key} style={{ display:"grid", gridTemplateColumns:"140px 1fr", gap:12, fontSize:13, lineHeight:1.7 }}>
                          <span style={{ color:"var(--bs-gold)", letterSpacing:".04em" }}>{field.label}</span>
                          <span style={{ color:"var(--bs-cream-dim)" }}>{value}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Specifications */}
              {product.specifications && product.specifications.length > 0 && (
                <div style={{ paddingTop:24, marginTop:24, borderTop:"1px solid var(--bs-border)" }}>
                  <h3 style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:22, fontWeight:500, color:"var(--bs-cream)", marginBottom:16 }}>
                    Features & Specifications
                  </h3>
                  <ul style={{ display:"flex", flexDirection:"column", gap:8 }}>
                    {product.specifications.map((spec, i) => (
                      <li key={i} style={{ display:"flex", alignItems:"flex-start", gap:10, fontSize:13, color:"var(--bs-cream-dim)", lineHeight:1.7 }}>
                        <CheckCircle2 size={14} style={{ color:"var(--bs-gold)", marginTop:2, flexShrink:0 }} />
                        {spec}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Meta */}
              <div style={{ marginTop:20, display:"flex", flexDirection:"column", gap:5, fontSize:12, color:"var(--bs-cream-dim)" }}>
                {product.sku && (
                  <div style={{ display:"flex", gap:6, alignItems:"center" }}>
                    <Tag size={12} style={{ color:"var(--bs-gold-dim)" }} />
                    SKU: {product.sku}
                  </div>
                )}
                {product.weight && <div>Weight: {product.weight}g</div>}
                {product.dimensions && (product.dimensions.length > 0 || product.dimensions.width > 0) && (
                  <div>Dimensions: {product.dimensions.length} × {product.dimensions.width} × {product.dimensions.height} cm</div>
                )}
              </div>
            </div>
          </div>

          {/* Related Products */}
          {relatedProducts.length > 0 && (
            <div style={{ marginTop:80 }}>
              <div style={{ textAlign:"center", marginBottom:40 }}>
                <div className="bs-section-eyebrow">You May Also Like</div>
                <h2 style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:"clamp(28px,3vw,42px)", fontWeight:300, color:"var(--bs-cream)" }}>
                  Related Products
                </h2>
              </div>
              <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:24 }} className="related-grid">
                {relatedProducts.map((p) => <ProductCard key={p.id} {...p} />)}
              </div>
            </div>
          )}
        </div>
      </div>

      <Footer />

      <style>{`
        @media (max-width:900px) {
          .product-detail-grid { grid-template-columns:1fr !important; }
          .product-detail-wrap { padding:0 16px 60px !important; }
          .related-grid { grid-template-columns:1fr !important; }
          .breadcrumb-wrap { padding:14px 16px !important; }
        }
      `}</style>
    </div>
  );
};

export default ProductDetail;
