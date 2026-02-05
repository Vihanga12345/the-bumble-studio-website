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
        
        <div className="p-6 relative">
          {category && (
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">
              {category}
            </p>
          )}
          <h3 className="font-playfair font-semibold text-lg text-foreground mb-2 group-hover:text-gold transition-colors">
            {name}
          </h3>
          <div className="flex items-center justify-between gap-2">
            <span className="text-gold font-semibold text-xl">Rs {price}</span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={(e) => {
                  e.preventDefault();
                  addToCart({ id, productId: id, variantId: null, name, price, image });
                }}
                className="border-gold text-gold hover:bg-gold hover:text-accent-foreground transition-all duration-300"
              >
                <ShoppingCart size={16} />
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="border-gold text-gold hover:bg-gold hover:text-accent-foreground transition-all duration-300"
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
