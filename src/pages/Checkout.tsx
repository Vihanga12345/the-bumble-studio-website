import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useCart } from "@/contexts/CartContext";
import { createOrder } from "@/lib/orderService";

const Checkout = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const { items, totalPrice, clearCart, updatePrice } = useCart();
  const [step, setStep] = useState(1);
  const [orderComplete, setOrderComplete] = useState(false);
  const [orderNumber, setOrderNumber] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Form data
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    zip: ""
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.id]: e.target.value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0 && step === 1) {
      toast({
        title: "Cart is Empty",
        description: "Please add items to your cart before checking out.",
        variant: "destructive",
      });
      navigate("/products");
      return;
    }
    if (step < 2) {
      setStep(step + 1);
    } else {
      // Create order in database
      setIsSubmitting(true);
      try {
        const shipping = 8.00;
        const total = totalPrice + shipping;
        
        const orderData = {
          customer_name: `${formData.firstName} ${formData.lastName}`,
          customer_email: formData.email || "customer@example.com",
          customer_phone: formData.phone || "N/A",
          shipping_address: formData.address,
          shipping_city: formData.city,
          shipping_postal_code: formData.zip,
          payment_method: "Credit Card",
          total_amount: total,
          items: items.map(item => ({
            product_id: item.productId || item.id,
            product_name: item.name,
            quantity: item.quantity,
            unit_price: item.price,
            total_price: item.price * item.quantity,
            variant_id: item.variantId || null
          }))
        };

        const order = await createOrder(orderData);

        const messageLines = [
          `Order Number: ${order.order_number}`,
          `Customer: ${formData.firstName} ${formData.lastName}`,
          `Phone: ${formData.phone || 'N/A'}`,
          `Email: ${formData.email || 'N/A'}`,
          `Address: ${formData.address}, ${formData.city}, ${formData.state} ${formData.zip}`,
          'Items:',
          ...items.map(item => `- ${item.name} x ${item.quantity} @ Rs ${item.price.toFixed(2)}`),
          `Total: Rs ${total.toFixed(2)}`
        ];
        const whatsappMessage = messageLines.join('\n');

        try {
          await navigator.clipboard.writeText(whatsappMessage);
        } catch (clipboardError) {
          console.error('Clipboard write failed:', clipboardError);
        }

        const whatsappUrl = `https://wa.me/94769876880?text=${encodeURIComponent(whatsappMessage)}`;
        window.open(whatsappUrl, "_blank", "noopener,noreferrer");
        setOrderNumber(order.order_number);
        setOrderComplete(true);
        clearCart();
        toast({
          title: "Order Confirmed!",
          description: `Your order #${order.order_number} has been placed successfully.`,
        });
      } catch (error) {
        console.error("Error creating order:", error);
        toast({
          title: "Order Failed",
          description: "There was an error placing your order. Please try again.",
          variant: "destructive",
        });
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  if (orderComplete) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-20 sm:pt-24 md:pt-32 pb-12 sm:pb-16 md:pb-20">
          <div className="container mx-auto px-4 sm:px-6">
            <div className="max-w-2xl mx-auto text-center">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-gold mx-auto mb-6 sm:mb-8 flex items-center justify-center shadow-gold-glow">
                <Check size={40} className="sm:w-12 sm:h-12 text-accent-foreground" />
              </div>
              <h1 className="font-playfair font-bold text-2xl sm:text-3xl md:text-4xl text-foreground mb-3 sm:mb-4">
                Thank You for Your Order!
              </h1>
              {orderNumber && (
                <p className="text-gold text-lg sm:text-xl mb-3 sm:mb-4 font-semibold">
                  Order Number: {orderNumber}
                </p>
              )}
              <p className="text-muted-foreground text-sm sm:text-base md:text-lg mb-6 sm:mb-8">
                Your order has been confirmed. We'll send you tracking information once your items ship.
              </p>
              <Button
                onClick={() => (window.location.href = "/")}
                className="bg-gradient-gold text-accent-foreground hover:shadow-gold-glow font-playfair text-base sm:text-lg px-6 sm:px-8"
              >
                Continue Shopping
              </Button>
            </div>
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
          <h1 className="font-playfair font-bold text-2xl sm:text-3xl md:text-4xl text-foreground mb-6 sm:mb-8 text-center">
            Checkout
          </h1>

          {/* Progress Steps */}
          <div className="max-w-3xl mx-auto mb-8 sm:mb-12">
            <div className="flex items-center justify-center">
              {[1, 2].map((s) => (
                <div key={s} className="flex items-center">
                  <div
                    className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center font-semibold text-sm sm:text-base ${
                      step >= s
                        ? "bg-gradient-gold text-accent-foreground shadow-emboss"
                        : "bg-card text-muted-foreground border border-stitching"
                    }`}
                  >
                    {s}
                  </div>
                  {s < 2 && (
                    <div
                      className={`h-0.5 w-24 sm:w-32 md:w-48 mx-2 ${
                        step > s ? "bg-gold" : "bg-border"
                      }`}
                    />
                  )}
                </div>
              ))}
            </div>
            <div className="flex justify-center gap-16 sm:gap-32 md:gap-48 mt-2">
              <span className="text-xs sm:text-sm text-muted-foreground">Shipping</span>
              <span className="text-xs sm:text-sm text-muted-foreground">Review</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="max-w-3xl mx-auto">
            <div className="bg-card rounded-lg p-4 sm:p-6 md:p-8 border border-stitching/30 mb-4 sm:mb-6">
              {step === 1 && (
                <div className="space-y-4 sm:space-y-6">
                  <h2 className="font-playfair font-semibold text-xl sm:text-2xl text-foreground mb-4 sm:mb-6">
                    Shipping Information
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                    <div>
                      <Label htmlFor="firstName" className="text-foreground mb-2 block text-sm sm:text-base">
                        First Name
                      </Label>
                      <Input
                        id="firstName"
                        value={formData.firstName}
                        onChange={handleInputChange}
                        className="bg-input border-stitching focus:border-gold focus:ring-gold"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="lastName" className="text-foreground mb-2 block text-sm sm:text-base">
                        Last Name
                      </Label>
                      <Input
                        id="lastName"
                        value={formData.lastName}
                        onChange={handleInputChange}
                        className="bg-input border-stitching focus:border-gold focus:ring-gold"
                        required
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                    <div>
                      <Label htmlFor="email" className="text-foreground mb-2 block text-sm sm:text-base">
                        Email
                      </Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        className="bg-input border-stitching focus:border-gold focus:ring-gold"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="phone" className="text-foreground mb-2 block text-sm sm:text-base">
                        Phone
                      </Label>
                      <Input
                        id="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={handleInputChange}
                        className="bg-input border-stitching focus:border-gold focus:ring-gold"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="address" className="text-foreground mb-2 block text-sm sm:text-base">
                      Address
                    </Label>
                    <Input
                      id="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      className="bg-input border-stitching focus:border-gold focus:ring-gold"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
                    <div>
                      <Label htmlFor="city" className="text-foreground mb-2 block text-sm sm:text-base">
                        City
                      </Label>
                      <Input
                        id="city"
                        value={formData.city}
                        onChange={handleInputChange}
                        className="bg-input border-stitching focus:border-gold focus:ring-gold"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="state" className="text-foreground mb-2 block text-sm sm:text-base">
                        State
                      </Label>
                      <Input
                        id="state"
                        value={formData.state}
                        onChange={handleInputChange}
                        className="bg-input border-stitching focus:border-gold focus:ring-gold"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="zip" className="text-foreground mb-2 block text-sm sm:text-base">
                        ZIP Code
                      </Label>
                      <Input
                        id="zip"
                        value={formData.zip}
                        onChange={handleInputChange}
                        className="bg-input border-stitching focus:border-gold focus:ring-gold"
                        required
                      />
                    </div>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-4 sm:space-y-6">
                  <h2 className="font-playfair font-semibold text-xl sm:text-2xl text-foreground mb-4 sm:mb-6">
                    Order Summary
                  </h2>
                  <div className="bg-leather-dark/50 rounded-lg p-4 sm:p-6 space-y-4">
                    {items.map((item) => (
                      <div key={item.id} className="flex flex-col gap-2 text-foreground">
                        <div className="flex items-center justify-between text-sm sm:text-base">
                          <span className="flex-1 pr-2">{item.name} x {item.quantity}</span>
                          <span className="whitespace-nowrap">Rs {(item.price * item.quantity).toFixed(2)}</span>
                        </div>
                        <div className="flex items-center gap-2 sm:gap-3">
                          <span className="text-xs sm:text-sm text-muted-foreground">Unit Price</span>
                          <Input
                            type="number"
                            min="0"
                            step="0.01"
                            value={item.price}
                            onChange={(e) => updatePrice(item.id, parseFloat(e.target.value) || 0)}
                            className="w-20 sm:w-28 h-8 text-sm"
                          />
                        </div>
                      </div>
                    ))}
                    <div className="flex justify-between text-muted-foreground text-sm sm:text-base">
                      <span>Shipping</span>
                      <span>Rs {items.length > 0 ? '8.00' : '0.00'}</span>
                    </div>
                    <div className="border-t border-stitching/30 pt-4 flex justify-between font-semibold text-foreground text-base sm:text-lg">
                      <span>Total</span>
                      <span className="text-gold">Rs {items.length > 0 ? (totalPrice + 8).toFixed(2) : '0.00'}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row justify-between gap-3 sm:gap-0">
              {step > 1 && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep(step - 1)}
                  className="border-gold text-gold hover:bg-gold hover:text-accent-foreground w-full sm:w-auto"
                >
                  Back
                </Button>
              )}
              <Button
                type="submit"
                disabled={isSubmitting}
                className="sm:ml-auto bg-gradient-gold text-accent-foreground hover:shadow-gold-glow font-playfair text-base sm:text-lg px-6 sm:px-8 w-full sm:w-auto"
              >
                {isSubmitting ? "Processing..." : step === 2 ? "Confirm Order" : "Continue"}
              </Button>
            </div>
          </form>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Checkout;
