import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import { ShoppingCart, ChevronLeft, ChevronRight } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { fetchProductById, fetchProductsByCategory } from "@/lib/productService";
import { Product } from "@/integrations/supabase/types";
import { toast } from "sonner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const ProductDetail = () => {
  const { id } = useParams();
  const { addToCart } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [allImages, setAllImages] = useState<string[]>([]);
  const [selectedVariantId, setSelectedVariantId] = useState("");

  useEffect(() => {
    const loadProduct = async () => {
      if (!id) return;
      
      setLoading(true);
      try {
        const productData = await fetchProductById(id);
        
        if (!productData) {
          toast.error("Product not found");
          setLoading(false);
          return;
        }

        setProduct(productData);
        // Only set selected variant if product has variants
        if (productData.variants && productData.variants.length > 0) {
          setSelectedVariantId(productData.variants[0].id);
        } else {
          setSelectedVariantId(""); // Clear variant selection for items without variants
        }

        // Load related products from same category
        if (productData.category) {
          const related = await fetchProductsByCategory(productData.category);
          setRelatedProducts(related.filter(p => p.id !== id).slice(0, 3));
        }
      } catch (error) {
        console.error("Error loading product:", error);
        toast.error("Failed to load product");
      } finally {
        setLoading(false);
      }
    };

    loadProduct();
  }, [id]);

  const selectedVariant = product?.variants?.find(variant => variant.id === selectedVariantId) || null;

  useEffect(() => {
    if (!product) return;
    const images: string[] = [];
    if (selectedVariant) {
      if (selectedVariant.image) {
        images.push(selectedVariant.image);
      }
      if (selectedVariant.additional_images && Array.isArray(selectedVariant.additional_images)) {
        images.push(...selectedVariant.additional_images.filter(img => img));
      }
    } else {
      if (product.image) {
        images.push(product.image);
      }
      if (product.additional_images && Array.isArray(product.additional_images)) {
        images.push(...product.additional_images.filter(img => img));
      }
    }
    setAllImages(images.length > 0 ? images : ['/placeholder.svg?height=400&width=400']);
    setSelectedImageIndex(0);
  }, [product, selectedVariant]);

  const nextImage = () => {
    setSelectedImageIndex((prev) => (prev + 1) % allImages.length);
  };

  const previousImage = () => {
    setSelectedImageIndex((prev) => (prev - 1 + allImages.length) % allImages.length);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-20 sm:pt-24 md:pt-32 pb-12 sm:pb-16 md:pb-20 flex items-center justify-center">
          <div className="text-center">
            <p className="text-muted-foreground text-sm sm:text-base md:text-lg">Loading product...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-20 sm:pt-24 md:pt-32 pb-12 sm:pb-16 md:pb-20 flex items-center justify-center">
          <div className="text-center px-4">
            <h2 className="text-xl sm:text-2xl font-bold text-foreground mb-4">Product Not Found</h2>
            <Link to="/products">
              <Button className="bg-gradient-gold">Browse Products</Button>
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="pt-20 sm:pt-24 md:pt-32 pb-12 sm:pb-16 md:pb-20">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 md:gap-12 mb-12 sm:mb-16 md:mb-20">
            {/* Product Images with Gallery */}
            <div className="space-y-3 sm:space-y-4">
              {/* Main Image */}
            <div className="relative">
              <div className="aspect-square rounded-lg overflow-hidden bg-leather-dark shadow-leather">
                <img
                    src={allImages[selectedImageIndex]}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              </div>
                
                {/* Image Navigation */}
                {allImages.length > 1 && (
                  <>
                    <button
                      onClick={previousImage}
                      className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-card/80 backdrop-blur-sm flex items-center justify-center text-foreground hover:text-gold transition-colors shadow-emboss"
                    >
                      <ChevronLeft size={18} className="sm:w-5 sm:h-5" />
                </button>
                    <button
                      onClick={nextImage}
                      className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-card/80 backdrop-blur-sm flex items-center justify-center text-foreground hover:text-gold transition-colors shadow-emboss"
                    >
                      <ChevronRight size={18} className="sm:w-5 sm:h-5" />
                </button>
                  </>
                )}
              </div>

              {/* Thumbnail Gallery */}
              {allImages.length > 1 && (
                <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
                  {allImages.map((image, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImageIndex(index)}
                      className={`aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                        selectedImageIndex === index
                          ? 'border-gold shadow-gold-glow'
                          : 'border-transparent hover:border-gold/50'
                      }`}
                    >
                      <img
                        src={image}
                        alt={`${product.name} ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Details */}
            <div className="flex flex-col justify-center">
              <p className="text-xs sm:text-sm text-muted-foreground uppercase tracking-wider mb-2">
                {product.category}
              </p>
              <h1 className="font-playfair font-bold text-2xl sm:text-3xl md:text-4xl text-foreground mb-3 sm:mb-4">
                {product.name}
              </h1>
              
              {/* Variant Selection - Only show if product has variants */}
              {product.variants && product.variants.length > 0 && (
                <div className="mb-4 sm:mb-6">
                  <p className="text-xs sm:text-sm text-muted-foreground uppercase tracking-wider mb-2">
                    Select Option
                  </p>
                  <Select value={selectedVariantId} onValueChange={setSelectedVariantId}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select an option" />
                    </SelectTrigger>
                    <SelectContent>
                      {product.variants.map((variant) => (
                        <SelectItem key={variant.id} value={variant.id}>
                          {variant.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {/* Price Display */}
              <div className="mb-4 sm:mb-6">
                {product.isOnSale && product.originalPrice && !selectedVariant ? (
                  <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                    <p className="text-2xl sm:text-3xl text-gold font-semibold">
                      Rs {product.salePrice || product.price}
                    </p>
                    <p className="text-lg sm:text-xl text-muted-foreground line-through">
                      Rs {product.originalPrice}
                    </p>
                    <span className="px-2 sm:px-3 py-1 bg-gold/20 text-gold text-xs sm:text-sm font-semibold rounded">
                      SALE
                    </span>
                  </div>
                ) : (
                  <p className="text-2xl sm:text-3xl text-gold font-semibold">
                    Rs {selectedVariant ? selectedVariant.price : product.price}
                  </p>
                )}
              </div>

              {/* Description */}
              <div className="bg-card/50 rounded p-4 sm:p-5 md:p-6 mb-6 sm:mb-8 border border-stitching/30">
                <p className="text-muted-foreground leading-relaxed text-sm sm:text-base">
                  {product.description || 'No description available.'}
                </p>
              </div>

              {/* Features/Specifications */}
              {product.specifications && product.specifications.length > 0 && (
              <div className="mb-6 sm:mb-8">
                <h3 className="font-playfair font-semibold text-base sm:text-lg text-foreground mb-3 sm:mb-4">
                  Features
                </h3>
                <ul className="space-y-2">
                    {product.specifications.map((feature, index) => (
                    <li key={index} className="flex items-center gap-3 text-muted-foreground text-sm sm:text-base">
                      <span className="w-1.5 h-1.5 rounded-full bg-gold flex-shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
              )}

              {/* Product Meta */}
              {(product.weight || product.sku) && (
                <div className="mb-6 sm:mb-8 p-3 sm:p-4 bg-card/30 rounded border border-stitching/20">
                  <div className="grid grid-cols-2 gap-3 sm:gap-4 text-xs sm:text-sm">
                    {product.sku && (
                      <div>
                        <span className="text-muted-foreground">SKU:</span>
                        <span className="ml-2 text-foreground font-medium block sm:inline">{product.sku}</span>
                      </div>
                    )}
                    {product.weight && (
                      <div>
                        <span className="text-muted-foreground">Weight:</span>
                        <span className="ml-2 text-foreground font-medium block sm:inline">{product.weight} kg</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-3 sm:gap-4">
                <Button
                  size="lg"
                  onClick={() => {
                    // For items with variants, use selected variant; for items without, use main product
                    const itemToAdd = selectedVariant || product;
                    const variantLabel = selectedVariant ? ` (${selectedVariant.name})` : '';
                    
                    addToCart({
                      id: selectedVariant ? selectedVariant.id : product.id,
                      productId: product.id,
                      variantId: selectedVariant ? selectedVariant.id : null,
                      name: `${product.name}${variantLabel}`,
                      price: selectedVariant ? selectedVariant.price : product.price,
                      image: selectedVariant?.image || product.image
                    });
                    toast.success(`${product.name}${variantLabel} added to cart!`);
                  }}
                  className="w-full bg-gradient-gold text-accent-foreground hover:shadow-gold-glow font-playfair text-base sm:text-lg py-5 sm:py-6"
                >
                  <ShoppingCart className="mr-2" size={18} />
                  Add to Cart
                </Button>
              </div>
            </div>
          </div>

          {/* Related Products */}
          {relatedProducts.length > 0 && (
          <div>
            <h2 className="font-playfair font-bold text-2xl sm:text-3xl text-foreground mb-6 sm:mb-8">
              You May Also Like
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
                {relatedProducts.map((relatedProduct) => (
                  <ProductCard key={relatedProduct.id} {...relatedProduct} />
              ))}
            </div>
          </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default ProductDetail;
