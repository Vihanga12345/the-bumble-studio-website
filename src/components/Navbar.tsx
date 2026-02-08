import { Link, useLocation } from "react-router-dom";
import { ShoppingCart, Menu, X } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useState } from "react";
const logo = "/The Bumble Studio LOGO.png";

const Navbar = () => {
  const location = useLocation();
  const { items, totalItems, removeFromCart, updateQuantity } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  const isActive = (path: string) => location.pathname === path;
  
  const navLinks = [
    { path: "/", label: "Home" },
    { path: "/products", label: "Products" },
    { path: "/about", label: "About Us" },
    { path: "/see-your-order", label: "See Your Order" }
  ];
  
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-stitching/30">
      <div className="container mx-auto px-4 sm:px-6 py-3 sm:py-4">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 sm:gap-3 group">
            <img src={logo} alt="The Bumble Studio Logo" className="h-8 sm:h-10 w-auto max-w-[100px] sm:max-w-[140px] object-contain" />
            <span className="font-playfair font-semibold text-base sm:text-xl text-leather-dark tracking-wide hidden xs:inline">
              The Bumble Studio
            </span>
          </Link>
          
          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8 text-leather-dark">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`font-playfair text-sm tracking-wider uppercase transition-all duration-300 ${
                  isActive(link.path)
                    ? "text-gold"
                    : "text-leather-dark hover:text-gold"
                }`}
              >
                {link.label}
              </Link>
            ))}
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
              <SheetContent className="bg-card border-stitching/30 w-full sm:w-[400px]">
                <SheetHeader>
                  <SheetTitle className="font-playfair text-2xl text-foreground">Shopping Cart</SheetTitle>
                </SheetHeader>
                <div className="mt-8 space-y-4 max-h-[calc(100vh-200px)] overflow-y-auto">
                  {items.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">Your cart is empty</p>
                  ) : (
                    <>
                      {items.map((item) => (
                        <div key={item.id} className="flex gap-3 sm:gap-4 bg-leather-dark/30 rounded-lg p-3 sm:p-4 border border-stitching/20">
                          <img src={item.image} alt={item.name} className="w-16 h-16 sm:w-20 sm:h-20 object-cover rounded" />
                          <div className="flex-1 min-w-0">
                            <h4 className="font-playfair text-foreground font-semibold text-sm sm:text-base truncate">{item.name}</h4>
                            <p className="text-gold text-sm sm:text-base">Rs {item.price}</p>
                            <div className="flex items-center gap-2 mt-2">
                              <button
                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                className="w-7 h-7 sm:w-8 sm:h-8 rounded bg-leather-dark text-gold border border-gold/30 hover:bg-gold hover:text-accent-foreground text-sm sm:text-base"
                              >
                                -
                              </button>
                              <span className="text-foreground text-sm sm:text-base">{item.quantity}</span>
                              <button
                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                className="w-7 h-7 sm:w-8 sm:h-8 rounded bg-leather-dark text-gold border border-gold/30 hover:bg-gold hover:text-accent-foreground text-sm sm:text-base"
                              >
                                +
                              </button>
                              <button
                                onClick={() => removeFromCart(item.id)}
                                className="ml-auto text-xs sm:text-sm text-muted-foreground hover:text-gold whitespace-nowrap"
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                      <div className="border-t border-stitching/30 pt-4 mt-4 sticky bottom-0 bg-card">
                        <div className="flex justify-between mb-4">
                          <span className="font-playfair text-foreground font-semibold">Total:</span>
                          <span className="text-gold font-bold text-lg sm:text-xl">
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

          {/* Mobile Navigation */}
          <div className="flex md:hidden items-center gap-2">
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
              <SheetContent className="bg-card border-stitching/30 w-full sm:w-[400px]">
                <SheetHeader>
                  <SheetTitle className="font-playfair text-2xl text-foreground">Shopping Cart</SheetTitle>
                </SheetHeader>
                <div className="mt-8 space-y-4 max-h-[calc(100vh-200px)] overflow-y-auto">
                  {items.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">Your cart is empty</p>
                  ) : (
                    <>
                      {items.map((item) => (
                        <div key={item.id} className="flex gap-3 bg-leather-dark/30 rounded-lg p-3 border border-stitching/20">
                          <img src={item.image} alt={item.name} className="w-16 h-16 object-cover rounded" />
                          <div className="flex-1 min-w-0">
                            <h4 className="font-playfair text-foreground font-semibold text-sm truncate">{item.name}</h4>
                            <p className="text-gold text-sm">Rs {item.price}</p>
                            <div className="flex items-center gap-2 mt-2">
                              <button
                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                className="w-7 h-7 rounded bg-leather-dark text-gold border border-gold/30 hover:bg-gold hover:text-accent-foreground"
                              >
                                -
                              </button>
                              <span className="text-foreground text-sm">{item.quantity}</span>
                              <button
                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                className="w-7 h-7 rounded bg-leather-dark text-gold border border-gold/30 hover:bg-gold hover:text-accent-foreground"
                              >
                                +
                              </button>
                              <button
                                onClick={() => removeFromCart(item.id)}
                                className="ml-auto text-xs text-muted-foreground hover:text-gold"
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                      <div className="border-t border-stitching/30 pt-4 mt-4 sticky bottom-0 bg-card">
                        <div className="flex justify-between mb-4">
                          <span className="font-playfair text-foreground font-semibold">Total:</span>
                          <span className="text-gold font-bold text-lg">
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
            
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-leather-dark hover:text-gold transition-colors duration-300"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-4 pb-4 border-t border-stitching/30 pt-4 space-y-2">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`block py-3 px-4 rounded-lg font-playfair text-sm tracking-wider uppercase transition-all duration-300 ${
                  isActive(link.path)
                    ? "bg-gold/10 text-gold"
                    : "text-leather-dark hover:bg-leather-dark/5 hover:text-gold"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
