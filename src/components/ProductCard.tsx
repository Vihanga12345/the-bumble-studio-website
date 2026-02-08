import { Link } from "react-router-dom";
import { Button } from "./ui/button";
import { ShoppingCart } from "lucide-react";
import { useCart } from "@/contexts/CartContext";

interface ProductCardProps {
  id: string;
  name: string;
  price: number;
  image: string;
  category?: string;
}

const ProductCard = ({ id, name, price, image, category }: ProductCardProps) => {
  const { addToCart } = useCart();
  return (
    <Link to={`/product/${id}`}>
      <div className="group relative bg-card rounded overflow-hidden shadow-leather transition-all duration-300 hover:shadow-gold-glow hover:scale-[1.02]">
        <div className="aspect-square overflow-hidden bg-leather-dark">
          <img
            src={image}
            alt={name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
        </div>
        
        <div className="absolute inset-0 bg-gradient-to-t from-leather-dark/95 via-leather-dark/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        
        <div className="p-4 sm:p-5 md:p-6 relative">
          {category && (
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1 sm:mb-2">
              {category}
            </p>
          )}
          <h3 className="font-playfair font-semibold text-base sm:text-lg text-foreground mb-2 group-hover:text-gold transition-colors line-clamp-1">
            {name}
          </h3>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <span className="text-gold font-semibold text-lg sm:text-xl">Rs {price}</span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={(e) => {
                  e.preventDefault();
                  addToCart({ id, productId: id, variantId: null, name, price, image });
                }}
                className="flex-1 sm:flex-none border-gold text-gold hover:bg-gold hover:text-accent-foreground transition-all duration-300 text-xs sm:text-sm min-h-[36px]"
              >
                <ShoppingCart size={14} className="sm:w-4 sm:h-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="flex-1 sm:flex-none border-gold text-gold hover:bg-gold hover:text-accent-foreground transition-all duration-300 text-xs sm:text-sm min-h-[36px]"
              >
                View
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
