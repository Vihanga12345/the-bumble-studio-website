import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { getOrderByNumber } from "@/lib/orderService";
import { supabase } from "@/integrations/supabase/client";
import { Check, Image as ImageIcon } from "lucide-react";

interface OrderImage {
  id: string;
  image_url: string;
  image_order: number;
}

interface Milestone {
  id: string;
  milestone_name: string;
  milestone_order: number;
  is_completed: boolean;
  completed_at: string | null;
}

const SeeYourOrder = () => {
  const [orderNumber, setOrderNumber] = useState("");
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [orderImages, setOrderImages] = useState<OrderImage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const handleSearch = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setMilestones([]);
    setOrderImages([]);

    const trimmed = orderNumber.trim();
    if (!trimmed) {
      setError("Please enter your order number.");
      return;
    }

    setIsLoading(true);
    try {
      const order = await getOrderByNumber(trimmed);
      if (!order) {
        setError("Order not found. Please check your order number.");
        return;
      }

      // Fetch milestones (checkboxes)
      const { data: milestonesData, error: milestonesError } = await supabase
        .from('order_milestones')
        .select('*')
        .eq('order_id', order.id)
        .order('milestone_order');

      if (milestonesError) throw milestonesError;

      setMilestones(milestonesData || []);

      // Fetch order images (up to 8 images for the entire order)
      const { data: imagesData, error: imagesError } = await supabase
        .from('order_images')
        .select('*')
        .eq('order_id', order.id)
        .order('image_order')
        .limit(8);

      if (imagesError) throw imagesError;

      setOrderImages(imagesData || []);
      
      if ((milestonesData || []).length === 0 && (imagesData || []).length === 0) {
        setError("No information available for this order yet.");
      }
    } catch (searchError) {
      console.error("Order search error:", searchError);
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="pt-20 sm:pt-24 md:pt-32 pb-12 sm:pb-16 md:pb-20">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center mb-8 sm:mb-10 md:mb-12">
            <h1 className="font-playfair font-bold text-2xl sm:text-3xl md:text-4xl lg:text-5xl text-foreground mb-3 sm:mb-4">
              See Your Order
            </h1>
            <p className="text-muted-foreground max-w-2xl mx-auto text-sm sm:text-base">
              Enter your order number to track the progress and see photos of your custom leather goods.
            </p>
          </div>

          <form onSubmit={handleSearch} className="max-w-xl mx-auto mb-8 sm:mb-10">
            <div className="flex flex-col sm:flex-row gap-3">
              <Input
                value={orderNumber}
                onChange={(event) => setOrderNumber(event.target.value)}
                placeholder="Enter your order number"
                className="flex-1 text-sm sm:text-base"
              />
              <Button type="submit" disabled={isLoading} className="w-full sm:w-auto">
                {isLoading ? "Searching..." : "Search"}
              </Button>
            </div>
          </form>

          {error && (
            <div className="text-center text-muted-foreground mb-8 sm:mb-10 p-4 sm:p-6 bg-muted/30 rounded-lg text-sm sm:text-base">
              {error}
            </div>
          )}

          {milestones.length > 0 && (
            <div className="space-y-6 sm:space-y-8">
              {/* Milestone Checklist */}
              <div className="bg-card/50 rounded-lg p-4 sm:p-6 border border-stitching/30">
                <h2 className="text-xl sm:text-2xl font-playfair font-semibold text-foreground mb-4 sm:mb-6">
                  Crafting Progress
                </h2>
                <div className="space-y-3">
                  {milestones.map((milestone) => (
                    <div
                      key={milestone.id}
                      className="flex items-start gap-3 p-3 rounded-lg transition-all hover:bg-muted/30"
                    >
                      <div
                        className={`flex-shrink-0 w-6 h-6 sm:w-7 sm:h-7 rounded border-2 flex items-center justify-center mt-0.5 ${
                          milestone.is_completed
                            ? 'bg-gold border-gold'
                            : 'border-muted-foreground/30'
                        }`}
                      >
                        {milestone.is_completed && (
                          <Check className="h-4 w-4 sm:h-5 sm:w-5 text-accent-foreground font-bold" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className={`text-sm sm:text-base font-medium ${
                          milestone.is_completed ? 'text-gold' : 'text-foreground'
                        }`}>
                          {milestone.milestone_name}
                        </h3>
                        {milestone.is_completed && milestone.completed_at && (
                          <p className="text-xs text-muted-foreground mt-1">
                            Completed on {new Date(milestone.completed_at).toLocaleDateString()}
                          </p>
                        )}
                        {!milestone.is_completed && (
                          <p className="text-xs text-muted-foreground mt-1">In progress...</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Order Images - 2x4 Grid */}
              {orderImages.length > 0 && (
                <div className="bg-card/50 rounded-lg p-4 sm:p-6 border border-stitching/30">
                  <h2 className="text-xl sm:text-2xl font-playfair font-semibold text-foreground mb-4 sm:mb-6">
                    Crafting Photos
                  </h2>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                    {orderImages.map((image, index) => (
                      <Dialog key={image.id}>
                        <DialogTrigger asChild>
                          <button
                            className="relative group overflow-hidden rounded-lg border-2 border-stitching shadow-leather hover:shadow-gold-glow hover:border-gold transition-all cursor-pointer aspect-square"
                            onClick={() => setSelectedImage(image.image_url)}
                          >
                            <img
                              src={image.image_url}
                              alt={`Crafting photo ${index + 1}`}
                              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                              loading="lazy"
                            />
                            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                              <ImageIcon className="h-6 w-6 sm:h-8 sm:w-8 text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow-lg" />
                            </div>
                          </button>
                        </DialogTrigger>
                        <DialogContent className="max-w-[95vw] sm:max-w-4xl w-full p-0">
                          <img
                            src={image.image_url}
                            alt={`Crafting photo ${index + 1} - Full size`}
                            className="w-full h-auto"
                          />
                        </DialogContent>
                      </Dialog>
                    ))}
                  </div>
                  {orderImages.length === 0 && (
                    <p className="text-center text-muted-foreground text-sm py-4">
                      No photos have been uploaded yet for this order.
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default SeeYourOrder;
