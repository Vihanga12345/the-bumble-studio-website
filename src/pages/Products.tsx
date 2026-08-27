import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import { fetchProducts, fetchCategories } from "@/lib/productService";
import { Product } from "@/integrations/supabase/types";
import { PRODUCT_CATEGORIES } from "@/lib/productConstants";

const Products = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([...PRODUCT_CATEGORIES]);
  const [activeCategory, setActiveCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    (async () => {
      setLoading(true);
      setError("");
      try {
        const [prods, cats] = await Promise.all([fetchProducts(), fetchCategories()]);
        setProducts(prods);
        setFilteredProducts(prods);
        setCategories(cats);
      } catch (e) {
        console.error("Failed to load products:", e);
        setError("Could not load products. Please refresh the page.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const applyFilters = (cat: string, query: string) => {
    let result = cat === "all" ? products : products.filter((p) =>
      (p.category || "").toLowerCase() === cat.toLowerCase()
    );
    if (query.trim()) {
      const q = query.toLowerCase();
      result = result.filter((p) =>
        p.name.toLowerCase().includes(q) || p.description?.toLowerCase().includes(q)
      );
    }
    setFilteredProducts(result);
  };

  const filterByCategory = (cat: string) => {
    setActiveCategory(cat);
    applyFilters(cat, searchQuery);
  };

  const handleSearch = (q: string) => {
    setSearchQuery(q);
    applyFilters(activeCategory, q);
  };

  return (
    <div style={{ minHeight:"100vh", background:"var(--bs-deep)" }}>
      <Navbar />

      <div style={{ paddingTop:"var(--bs-nav-h)" }}>
        {/* Page Hero */}
        <div className="bs-page-hero">
          <div className="bs-section-eyebrow">Explore</div>
          <h1 style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:"clamp(48px,6vw,80px)", fontWeight:300, color:"var(--bs-cream)", marginBottom:16 }}>
            All Products
          </h1>
          <p style={{ fontSize:14, color:"var(--bs-cream-dim)", fontWeight:300, maxWidth:520, margin:"0 auto", lineHeight:1.85 }}>
            Every item individually crafted. Select your piece and begin a lifelong relationship with leather.
          </p>
        </div>

        {/* Search + Filter */}
        <div style={{ maxWidth:1300, margin:"0 auto" }}>
          <div style={{ padding:"28px 60px 0" }} className="search-wrap">
            <input
              className="bs-form-input"
              type="search"
              placeholder="Search products…"
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              style={{ maxWidth:420 }}
            />
          </div>

          <div style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:12, padding:"24px 60px", flexWrap:"wrap" }} className="filter-bar-wrap">
            {["all", ...categories].map((cat) => (
              <button
                key={cat}
                onClick={() => filterByCategory(cat)}
                style={{
                  padding:"9px 22px", borderRadius:50, fontSize:11, fontFamily:'"Jost",sans-serif',
                  letterSpacing:".12em", textTransform:"uppercase", cursor:"pointer",
                  transition:"all var(--bs-t)",
                  border:`1px solid ${activeCategory === cat ? "var(--bs-gold)" : "var(--bs-border)"}`,
                  background: activeCategory === cat ? "rgba(201,168,76,0.12)" : "transparent",
                  color: activeCategory === cat ? "var(--bs-gold)" : "var(--bs-cream-dim)",
                }}
              >
                {cat === "all" ? "All" : cat}
              </button>
            ))}
          </div>
        </div>

        {/* Products Grid */}
        <div style={{ padding:"0 60px 80px", maxWidth:1300, margin:"0 auto" }} className="products-page-wrap">
          {loading ? (
            <div style={{ textAlign:"center", padding:"100px 0", color:"var(--bs-cream-dim)" }}>
              <div style={{ width:40, height:40, border:"2px solid var(--bs-gold)", borderTopColor:"transparent", borderRadius:"50%", animation:"spin .8s linear infinite", margin:"0 auto 20px" }} />
              <p style={{ fontSize:14 }}>Loading products…</p>
            </div>
          ) : error ? (
            <div style={{ textAlign:"center", padding:"100px 0" }}>
              <p style={{ color:"var(--bs-cream-dim)", fontSize:16, marginBottom:20 }}>{error}</p>
              <button className="bs-btn-outline" onClick={() => window.location.reload()}>Retry</button>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div style={{ textAlign:"center", padding:"100px 0" }}>
              <p style={{ color:"var(--bs-cream-dim)", fontSize:16 }}>
                {products.length === 0
                  ? "No products available yet. Enable \"Show on Website\" in the admin panel for products to appear here."
                  : "No products match your search."}
              </p>
              {products.length === 0 || activeCategory !== "all" || searchQuery ? (
                <button className="bs-btn-outline" style={{ marginTop:20 }} onClick={() => { setActiveCategory("all"); setSearchQuery(""); setFilteredProducts(products); }}>
                  Clear filters
                </button>
              ) : null}
            </div>
          ) : (
            <>
              <p style={{ fontSize:12, color:"var(--bs-cream-dim)", letterSpacing:".1em", marginBottom:24, textAlign:"right" }}>
                {filteredProducts.length} {filteredProducts.length === 1 ? "product" : "products"}
              </p>
              <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:24 }} className="products-full-grid">
                {filteredProducts.map((p) => (
                  <ProductCard key={p.id} {...p} />
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      <Footer />

      <style>{`
        @media (max-width:1024px) {
          .products-full-grid { grid-template-columns:repeat(2,1fr) !important; }
        }
        @media (max-width:640px) {
          .products-full-grid { grid-template-columns:1fr !important; }
          .products-page-wrap { padding:0 16px 60px !important; }
          .filter-bar-wrap { padding:16px !important; }
          .search-wrap { padding:16px 16px 0 !important; }
        }
      `}</style>
    </div>
  );
};

export default Products;
