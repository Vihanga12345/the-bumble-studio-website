import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import { fetchFeaturedProducts } from "@/lib/productService";
import { Product } from "@/integrations/supabase/types";
import heroImage from "@/assets/hero-leather.jpg";

const Index = () => {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadFeaturedProducts = async () => {
      setLoading(true);
      const products = await fetchFeaturedProducts();
      // If no featured products, get first 3 products
      if (products.length === 0) {
        const { fetchProducts } = await import("@/lib/productService");
        const allProducts = await fetchProducts();
        setFeaturedProducts(allProducts.slice(0, 3));
      } else {
        setFeaturedProducts(products.slice(0, 3));
      }
      setLoading(false);
    };

    loadFeaturedProducts();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative h-[60vh] sm:h-[70vh] md:h-[90vh] flex items-center justify-center overflow-hidden mt-14 sm:mt-16">
        <div className="absolute inset-0">
          <img
            src={heroImage}
            alt="Premium leather texture"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-hero" />
        </div>
        
        <div className="relative z-10 text-center px-4 sm:px-6 max-w-4xl mx-auto">
          <h1 className="font-playfair font-bold text-3xl sm:text-4xl md:text-5xl lg:text-7xl text-foreground mb-4 sm:mb-6 tracking-tight">
            Crafted to Last a{" "}
            <span className="text-gold">Lifetime</span>
          </h1>
          <p className="text-base sm:text-lg md:text-xl lg:text-2xl text-muted-foreground mb-6 sm:mb-8 font-light">
            Premium handcrafted leather goods built with traditional techniques and sustainable practices
          </p>
          <Link to="/products">
            <Button
              size="lg"
              className="bg-gradient-gold text-accent-foreground hover:shadow-gold-glow font-playfair text-base sm:text-lg px-6 py-4 sm:px-8 sm:py-6 rounded shadow-emboss transition-all duration-300"
            >
              Shop Now
            </Button>
          </Link>
        </div>
      </section>

      {/* Featured Products */}
      <section className="container mx-auto px-4 sm:px-6 py-12 sm:py-16 md:py-20">
        <div className="text-center mb-8 sm:mb-12">
          <h2 className="font-playfair font-bold text-2xl sm:text-3xl md:text-4xl text-foreground mb-3 sm:mb-4">
            Featured Collection
          </h2>
          <p className="text-muted-foreground text-sm sm:text-base md:text-lg max-w-2xl mx-auto px-4">
            Discover our most popular handcrafted pieces, each made with full-grain Italian leather and finished with hand-stitched detailing
          </p>
        </div>

        {loading ? (
          <div className="text-center py-10">
            <p className="text-muted-foreground text-sm sm:text-base">Loading featured products...</p>
          </div>
        ) : featuredProducts.length === 0 ? (
          <div className="text-center py-10">
            <p className="text-muted-foreground text-sm sm:text-base px-4">No products available yet. Products created in the admin panel will appear here.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} {...product} />
            ))}
          </div>
        )}
      </section>

      {/* Brand Story */}
      <section className="bg-gradient-leather py-12 sm:py-16 md:py-20">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="font-playfair font-bold text-2xl sm:text-3xl md:text-4xl text-foreground mb-4 sm:mb-6">
              Our Craft, Your Story
            </h2>
            <p className="text-muted-foreground text-sm sm:text-base md:text-lg leading-relaxed mb-6 sm:mb-8 px-4">
              For over three decades, we've been perfecting the art of leather craftsmanship. 
              Each piece is carefully constructed by skilled artisans using time-honored techniques 
              and the finest full-grain leather from sustainable sources. We believe in creating products 
              that age beautifully, develop a rich patina over time, and tell your unique story. 
              Every stitch, every edge, every detail is a testament to our commitment to quality and tradition.
            </p>
            <Link to="/about">
              <Button
                variant="outline"
                size="lg"
                className="border-gold text-gold hover:bg-gold hover:text-accent-foreground font-playfair px-6 sm:px-8 text-sm sm:text-base"
              >
                Learn More About Us
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Index;
