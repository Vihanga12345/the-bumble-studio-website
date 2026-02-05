import { Link, useLocation } from "react-router-dom";
import { ShoppingCart } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
const logo = "/The Bumble Studio LOGO.png";

const Navbar = () => {
  const location = useLocation();
  const { items, totalItems, removeFromCart, updateQuantity } = useCart();
  
  const isActive = (path: string) => location.pathname === path;
  
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-stitching/30">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <img src={logo} alt="The Bumble Studio Logo" className="h-10 w-auto max-w-[140px] object-contain" />
            <span className="font-playfair font-semibold text-xl text-leather-dark tracking-wide">
              The Bumble Studio
            </span>
          </Link>
          
          <div className="flex items-center gap-8 text-leather-dark">
            <Link
              to="/"
              className={`font-playfair text-sm tracking-wider uppercase transition-all duration-300 ${
                isActive("/")
                  ? "text-gold"
                  : "text-leather-dark hover:text-gold"
              }`}
            >
              Home
            </Link>
            <Link
              to="/products"
              className={`font-playfair text-sm tracking-wider uppercase transition-all duration-300 ${
                isActive("/products")
                  ? "text-gold"
                  : "text-leather-dark hover:text-gold"
              }`}
            >
              Products
            </Link>
            <Link
              to="/about"
              className={`font-playfair text-sm tracking-wider uppercase transition-all duration-300 ${
                isActive("/about")
                  ? "text-gold"
                  : "text-leather-dark hover:text-gold"
              }`}
            >
              About Us
            </Link>
            <Link
              to="/how-its-made"
              className={`font-playfair text-sm tracking-wider uppercase transition-all duration-300 ${
                isActive("/how-its-made")
                  ? "text-gold"
                  : "text-leather-dark hover:text-gold"
              }`}
            >
              How It&apos;s Made
            </Link>
            <Sheet>
              <SheetTrigger asChild>
                <button className="relative p-2 text-leather-dark hover:text-gold transition-colors duration-300">
                  <ShoppingCart size={20} />
                  {totalItems > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-gold rounded-full flex items-center justify-center text-xs font-bold text-accent-foreground">
                      {totalItems}
                    </span>
                  )}
                </button>
              </SheetTrigger>
              <SheetContent className="bg-card border-stitching/30">
                <SheetHeader>
                  <SheetTitle className="font-playfair text-2xl text-foreground">Shopping Cart</SheetTitle>
                </SheetHeader>
                <div className="mt-8 space-y-4">
                  {items.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">Your cart is empty</p>
                  ) : (
                    <>
                      {items.map((item) => (
                        <div key={item.id} className="flex gap-4 bg-leather-dark/30 rounded-lg p-4 border border-stitching/20">
                          <img src={item.image} alt={item.name} className="w-20 h-20 object-cover rounded" />
                          <div className="flex-1">
                            <h4 className="font-playfair text-foreground font-semibold">{item.name}</h4>
                            <p className="text-gold">Rs {item.price}</p>
                            <div className="flex items-center gap-2 mt-2">
                              <button
                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                className="w-6 h-6 rounded bg-leather-dark text-gold border border-gold/30 hover:bg-gold hover:text-accent-foreground"
                              >
                                -
                              </button>
                              <span className="text-foreground">{item.quantity}</span>
                              <button
                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                className="w-6 h-6 rounded bg-leather-dark text-gold border border-gold/30 hover:bg-gold hover:text-accent-foreground"
                              >
                                +
                              </button>
                              <button
                                onClick={() => removeFromCart(item.id)}
                                className="ml-auto text-sm text-muted-foreground hover:text-gold"
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                      <div className="border-t border-stitching/30 pt-4 mt-4">
                        <div className="flex justify-between mb-4">
                          <span className="font-playfair text-foreground font-semibold">Total:</span>
                          <span className="text-gold font-bold text-xl">
                            Rs {items.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)}
                          </span>
                        </div>
                        <Link to="/checkout">
                          <Button className="w-full bg-gradient-gold text-accent-foreground hover:shadow-gold-glow font-playfair">
                            Proceed to Checkout
                          </Button>
                        </Link>
                      </div>
                    </>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
