import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { getOrderByNumber } from "@/lib/orderService";
import { supabase } from "@/integrations/supabase/client";
import { Check, Image as ImageIcon } from "lucide-react";

interface MilestoneImage {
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
  images: MilestoneImage[];
}

const HowItsMade = () => {
  const [orderNumber, setOrderNumber] = useState("");
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const handleSearch = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setMilestones([]);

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

      // Fetch milestones with images
      const { data: milestonesData, error: milestonesError } = await supabase
        .from('order_milestones')
        .select('*')
        .eq('order_id', order.id)
        .order('milestone_order');

      if (milestonesError) throw milestonesError;

      // Fetch images for each milestone
      const milestonesWithImages = await Promise.all(
        (milestonesData || []).map(async (milestone) => {
          const { data: imagesData } = await supabase
            .from('milestone_images')
            .select('*')
            .eq('milestone_id', milestone.id)
            .order('image_order');

          return {
            ...milestone,
            images: imagesData || []
          };
        })
      );

      setMilestones(milestonesWithImages);
      
      if (milestonesWithImages.length === 0 || 
          milestonesWithImages.every(m => m.images.length === 0)) {
        setError("No craft images have been uploaded for this order yet.");
      }
    } catch (searchError) {
      console.error("How its made search error:", searchError);
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="pt-32 pb-20">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <h1 className="font-playfair font-bold text-4xl md:text-5xl text-foreground mb-4">
              How It&apos;s Made
            </h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Enter your order number to see the crafting process photos for your order.
            </p>
          </div>

          <form onSubmit={handleSearch} className="max-w-xl mx-auto mb-10">
            <div className="flex flex-col sm:flex-row gap-3">
              <Input
                value={orderNumber}
                onChange={(event) => setOrderNumber(event.target.value)}
                placeholder="Enter your order number"
                className="flex-1"
              />
              <Button type="submit" disabled={isLoading}>
                {isLoading ? "Searching..." : "Search"}
              </Button>
            </div>
          </form>

          {error && (
            <div className="text-center text-muted-foreground mb-10 p-6 bg-muted/30 rounded-lg">
              {error}
            </div>
          )}

          {milestones.length > 0 && (
            <div className="space-y-4">
              <div className="text-center mb-6">
                <h2 className="text-2xl font-playfair font-semibold text-foreground mb-2">
                  Your Crafting Journey
                </h2>
                <p className="text-muted-foreground text-sm">
                  Follow each step of your custom leather goods creation
                </p>
              </div>

              {milestones.map((milestone) => (
                <div
                  key={milestone.id}
                  className={`border rounded-lg p-4 transition-all ${
                    milestone.is_completed
                      ? 'bg-amber-50 border-amber-600'
                      : 'bg-white border-border'
                  }`}
                >
                  {/* Compact horizontal layout */}
                  <div className="flex items-center gap-3">
                    {/* Status indicator */}
                    <div
                      className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                        milestone.is_completed
                          ? 'bg-amber-500 text-white'
                          : 'bg-gray-200 text-gray-700'
                      }`}
                    >
                      {milestone.is_completed ? (
                        <Check className="h-5 w-5 font-bold" />
                      ) : (
                        <span className="text-base font-bold">{milestone.milestone_order}</span>
                      )}
                    </div>

                    {/* Milestone name */}
                    <div className="min-w-[160px]">
                      <h3 className={`text-base font-playfair font-bold ${
                        milestone.is_completed ? 'text-amber-900' : 'text-foreground'
                      }`}>
                        {milestone.milestone_name}
                      </h3>
                      {milestone.is_completed && milestone.completed_at && (
                        <p className="text-xs text-amber-700 font-medium">
                          ✓ {new Date(milestone.completed_at).toLocaleDateString()}
                        </p>
                      )}
                      {!milestone.is_completed && (
                        <p className="text-xs text-muted-foreground">In progress...</p>
                      )}
                    </div>

                    {/* Images in horizontal row */}
                    {milestone.images.length > 0 ? (
                      <div className="flex gap-2 flex-1 overflow-x-auto pb-1">
                        {milestone.images.map((image) => (
                          <Dialog key={image.id}>
                            <DialogTrigger asChild>
                              <button
                                className="relative group overflow-hidden rounded-lg border-2 border-stitching shadow-leather hover:shadow-gold-glow hover:border-gold transition-all cursor-pointer flex-shrink-0"
                                onClick={() => setSelectedImage(image.image_url)}
                              >
                                <img
                                  src={image.image_url}
                                  alt={`${milestone.milestone_name} - Image ${image.image_order + 1}`}
                                  className="w-20 h-20 object-cover group-hover:scale-110 transition-transform duration-300"
                                  loading="lazy"
                                />
                                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                                  <ImageIcon className="h-6 w-6 text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow-lg" />
                                </div>
                              </button>
                            </DialogTrigger>
                            <DialogContent className="max-w-4xl w-full p-0">
                              <img
                                src={image.image_url}
                                alt={`${milestone.milestone_name} - Full size`}
                                className="w-full h-auto"
                              />
                            </DialogContent>
                          </Dialog>
                        ))}
                      </div>
                    ) : (
                      <div className="flex-1 text-center py-2">
                        <p className="text-sm text-muted-foreground">No images uploaded yet</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default HowItsMade;
