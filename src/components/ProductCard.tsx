import { Link } from "react-router-dom";

// Leather product placeholder images from Unsplash (rotate by product index)
const LEATHER_PLACEHOLDERS = [
  "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1585386959984-a4155224a1ad?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1584917865442-de89be371e6e?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1547949003-9792a18a2601?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1598300042000-d8d8d1b13a87?auto=format&fit=crop&w=600&q=80",
];

let _cardIdx = 0;
const cardPlaceholderMap = new Map<string, string>();

function getPlaceholder(id: string): string {
  if (!cardPlaceholderMap.has(id)) {
    cardPlaceholderMap.set(id, LEATHER_PLACEHOLDERS[_cardIdx % LEATHER_PLACEHOLDERS.length]);
    _cardIdx++;
  }
  return cardPlaceholderMap.get(id)!;
}

function isValidImage(url: string | undefined | null): boolean {
  return !!(url && url.trim() && !url.includes("placeholder.svg") && !url.startsWith("data:image/svg"));
}

interface ProductCardProps {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  isOnSale?: boolean;
  image: string;
  category?: string;
  description?: string;
}

const ProductCard = ({ id, name, price, originalPrice, isOnSale, image, category, description }: ProductCardProps) => {
  const displayImage = isValidImage(image) ? image : getPlaceholder(id);

  return (
    <div className="bs-product-card">
      <Link to={`/product/${id}`} style={{ textDecoration:"none", display:"block" }}>
        {/* Image */}
        <div style={{
          height:240, position:"relative", overflow:"hidden",
          background:"var(--bs-mid)",
        }}>
          <img
            src={displayImage}
            alt={name}
            loading="lazy"
            style={{
              width:"100%", height:"100%", objectFit:"cover",
              transition:"transform 0.5s ease",
            }}
            onError={(e) => {
              const target = e.currentTarget;
              if (target.src !== getPlaceholder(id)) {
                target.src = getPlaceholder(id);
              }
            }}
            onMouseEnter={e => (e.currentTarget.style.transform = "scale(1.07)")}
            onMouseLeave={e => (e.currentTarget.style.transform = "scale(1)")}
          />
          {isOnSale && (
            <div style={{
              position:"absolute", top:16, right:16,
              background:"var(--bs-gold)", color:"var(--bs-deep)",
              borderRadius:50, padding:"4px 10px",
              fontSize:9, letterSpacing:".1em", textTransform:"uppercase", fontWeight:700,
            }}>
              SALE
            </div>
          )}
        </div>

        {/* Info */}
        <div style={{ padding:24 }}>
          <h3 style={{
            fontFamily:'"Cormorant Garamond",serif',
            fontSize:22, fontWeight:500,
            color:"var(--bs-cream)", marginBottom:8,
          }}>
            {name}
          </h3>
          {description && (
            <p style={{
              fontSize:12, color:"var(--bs-cream-dim)", lineHeight:1.7, marginBottom:20,
              display:"-webkit-box", WebkitLineClamp:2, WebkitBoxOrient:"vertical", overflow:"hidden",
            }}>
              {description}
            </p>
          )}
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
            <div>
              <span style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:24, fontWeight:500, color:"var(--bs-gold)" }}>
                Rs {price.toLocaleString()}
              </span>
              {isOnSale && originalPrice && (
                <span style={{ fontSize:13, color:"var(--bs-cream-dim)", textDecoration:"line-through", marginLeft:8 }}>
                  Rs {originalPrice.toLocaleString()}
                </span>
              )}
            </div>
            <span style={{
              fontSize:10, letterSpacing:".14em", textTransform:"uppercase",
              color:"var(--bs-gold-dim)", border:"1px solid var(--bs-border)",
              borderRadius:50, padding:"5px 14px",
            }}>
              {category || "View"}
            </span>
          </div>
        </div>
      </Link>
    </div>
  );
};

export default ProductCard;
