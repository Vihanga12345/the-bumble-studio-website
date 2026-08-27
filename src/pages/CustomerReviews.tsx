import { useState, useEffect, useRef } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { fetchReviews, submitReview, uploadReviewImage } from "@/lib/reviewService";
import { CustomerReview } from "@/lib/reviewService";
import { Upload, SendHorizontal, Star } from "lucide-react";

const CustomerReviews = () => {
  const [reviews, setReviews] = useState<CustomerReview[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(true);
  const [remark, setRemark] = useState("");
  const [name, setName] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const loadReviews = async () => {
    setLoadingReviews(true);
    try {
      const data = await fetchReviews();
      setReviews(data);
    } finally {
      setLoadingReviews(false);
    }
  };

  useEffect(() => { loadReviews(); }, []);

  const handleImageChange = (file: File | null) => {
    setImageFile(file);
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => setImagePreview(e.target?.result as string);
      reader.readAsDataURL(file);
    } else {
      setImagePreview(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!remark.trim()) { showToast("Please add a remark before submitting"); return; }
    if (!imageFile) { showToast("Please select an image"); return; }
    setIsSubmitting(true);
    try {
      const imageUrl = await uploadReviewImage(imageFile);
      await submitReview(imageUrl, remark.trim());
      setRemark("");
      setName("");
      setImageFile(null);
      setImagePreview(null);
      if (fileRef.current) fileRef.current.value = "";
      showToast("Review submitted — thank you!");
      await loadReviews();
    } catch (err: unknown) {
      showToast((err as Error).message || "Failed to submit review");
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

  return (
    <div style={{ minHeight:"100vh", background:"var(--bs-deep)" }}>
      <Navbar />
      <div style={{ paddingTop:"var(--bs-nav-h)" }}>

        {/* Page Hero */}
        <div className="bs-page-hero">
          <div className="bs-section-eyebrow">Real Stories</div>
          <h1 style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:"clamp(48px,6vw,80px)", fontWeight:300, color:"var(--bs-cream)", marginBottom:16 }}>
            Customer Reviews
          </h1>
          <p style={{ fontSize:14, color:"var(--bs-cream-dim)", fontWeight:300, maxWidth:520, margin:"0 auto", lineHeight:1.85 }}>
            Hear from our customers about their experience with our handcrafted leather goods.
          </p>
        </div>

        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:48, padding:"60px 60px 80px", maxWidth:1300, margin:"0 auto" }} className="reviews-layout">

          {/* Submit Form */}
          <div>
            <div className="bs-checkout-card">
              <h3 style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:28, fontWeight:500, color:"var(--bs-cream)", marginBottom:24 }}>
                Share Your Experience
              </h3>

              <form onSubmit={handleSubmit}>
                {/* Name (optional) */}
                <div style={{ marginBottom:16 }}>
                  <label className="bs-form-label">Your Name (optional)</label>
                  <input
                    className="bs-form-input"
                    type="text"
                    placeholder="Anonymous"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>

                {/* Remark */}
                <div style={{ marginBottom:16 }}>
                  <label className="bs-form-label">Your Review *</label>
                  <textarea
                    className="bs-form-input"
                    rows={4}
                    placeholder="Tell us about your experience with your leather piece…"
                    value={remark}
                    onChange={(e) => setRemark(e.target.value)}
                    required
                  />
                </div>

                {/* Image Upload */}
                <div style={{ marginBottom:24 }}>
                  <label className="bs-form-label">Upload Photo *</label>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    style={{ display:"none" }}
                    onChange={(e) => handleImageChange(e.target.files?.[0] || null)}
                  />
                  <div
                    onClick={() => fileRef.current?.click()}
                    style={{
                      cursor:"pointer", borderRadius:12,
                      border:"2px dashed var(--bs-border)",
                      padding:imagePreview ? 8 : 28,
                      textAlign:"center",
                      background:"rgba(23,51,31,0.04)",
                      transition:"border-color var(--bs-t)",
                      overflow:"hidden",
                    }}
                    onMouseEnter={e => ((e.currentTarget as HTMLElement).style.borderColor="var(--bs-gold)")}
                    onMouseLeave={e => ((e.currentTarget as HTMLElement).style.borderColor="var(--bs-border)")}
                  >
                    {imagePreview ? (
                      <img src={imagePreview} alt="Preview" style={{ width:"100%", maxHeight:200, objectFit:"cover", borderRadius:8 }} />
                    ) : (
                      <>
                        <Upload size={24} style={{ color:"var(--bs-cream-dim)", margin:"0 auto 8px" }} />
                        <p style={{ color:"var(--bs-cream-dim)", fontSize:13 }}>Click to upload photo</p>
                        <p style={{ color:"var(--bs-cream-dim)", fontSize:11, marginTop:4, opacity:.7 }}>JPG, PNG, or WEBP • Max 5MB</p>
                      </>
                    )}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bs-btn-primary"
                  style={{ width:"100%", justifyContent:"center" }}
                >
                  <SendHorizontal size={15} />
                  {isSubmitting ? "Submitting…" : "Submit Review"}
                </button>
              </form>
            </div>
          </div>

          {/* Reviews List */}
          <div>
            <h3 style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:28, fontWeight:500, color:"var(--bs-cream)", marginBottom:24 }}>
              Recent Reviews
            </h3>

            {loadingReviews ? (
              <div style={{ textAlign:"center", padding:"48px 0", color:"var(--bs-cream-dim)" }}>
                <div style={{ width:32, height:32, border:"2px solid var(--bs-gold)", borderTopColor:"transparent", borderRadius:"50%", animation:"spin .8s linear infinite", margin:"0 auto 12px" }} />
                Loading reviews…
              </div>
            ) : reviews.length === 0 ? (
              <div style={{ textAlign:"center", padding:"48px 0" }}>
                <Star size={36} style={{ color:"var(--bs-gold-dim)", margin:"0 auto 12px" }} />
                <p style={{ color:"var(--bs-cream-dim)", fontSize:14 }}>No reviews yet. Be the first to share your experience!</p>
              </div>
            ) : (
              <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
                {reviews.map((review) => (
                  <div key={review.id} className="bs-review-card">
                    {review.image_url && (
                      <img
                        src={review.image_url}
                        alt="Review"
                        style={{ width:"100%", maxHeight:200, objectFit:"cover", borderRadius:8, marginBottom:16 }}
                        loading="lazy"
                      />
                    )}
                    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
                      <span style={{ fontSize:14, color:"var(--bs-cream)", fontWeight:500 }}>
                        {/* name is not in the CustomerReview type, so show anonymous */}
                        Anonymous
                      </span>
                      <span style={{ fontSize:11, color:"var(--bs-gold-dim)" }}>
                        {formatDate(review.created_at)}
                      </span>
                    </div>
                    <p style={{ fontSize:13, color:"var(--bs-cream-dim)", lineHeight:1.8 }}>
                      {review.remark}
                    </p>
                    <div style={{ display:"flex", gap:2, marginTop:10 }}>
                      {[1,2,3,4,5].map((s) => (
                        <Star key={s} size={12} style={{ color:"var(--bs-gold)", fill:"var(--bs-gold)" }} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <Footer />

      {/* Toast */}
      <div className={`bs-toast${toast ? " show" : ""}`}>{toast}</div>

      <style>{`
        @media (max-width:900px) {
          .reviews-layout { grid-template-columns:1fr !important; padding:40px 20px 60px !important; }
        }
      `}</style>
    </div>
  );
};

export default CustomerReviews;
