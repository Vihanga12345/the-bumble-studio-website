import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import artisanImage from "@/assets/artisan-work.jpg";

const About = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="pt-20 sm:pt-24 md:pt-32 pb-12 sm:pb-16 md:pb-20">
        <div className="container mx-auto px-4 sm:px-6">
          {/* Hero Section */}
          <div className="text-center mb-10 sm:mb-12 md:mb-16">
            <h1 className="font-playfair font-bold text-3xl sm:text-4xl md:text-5xl lg:text-6xl text-foreground mb-4 sm:mb-6">
              Our Story
            </h1>
            <p className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              A legacy of craftsmanship, quality, and dedication to creating leather goods that stand the test of time
            </p>
          </div>

          {/* Main Content */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-10 md:gap-12 mb-12 sm:mb-16 md:mb-20">
            <div className="space-y-4 sm:space-y-5 md:space-y-6">
              <div className="bg-card/50 rounded-lg p-5 sm:p-6 md:p-8 border border-stitching/30">
                <h2 className="font-playfair font-bold text-xl sm:text-2xl md:text-3xl text-foreground mb-3 sm:mb-4">
                  Founded on Tradition
                </h2>
                <p className="text-muted-foreground leading-relaxed text-sm sm:text-base">
                  The Bumble Studio was born from a simple belief: that quality craftsmanship never goes out of style. 
                  For over three decades, we've been creating leather goods using traditional techniques passed down 
                  through generations of skilled artisans. Our workshop combines old-world methods with modern 
                  quality standards to create pieces that truly stand the test of time.
                </p>
              </div>

              <div className="bg-card/50 rounded-lg p-5 sm:p-6 md:p-8 border border-stitching/30">
                <h2 className="font-playfair font-bold text-xl sm:text-2xl md:text-3xl text-foreground mb-3 sm:mb-4">
                  Handcrafted Excellence
                </h2>
                <p className="text-muted-foreground leading-relaxed text-sm sm:text-base">
                  Every piece that leaves our workshop is a testament to meticulous attention to detail. Our artisans 
                  carefully select the finest full-grain Italian leather, hand-cut each piece, and use traditional 
                  saddle-stitching techniques that ensure durability. Each product develops a unique, beautiful 
                  patina over time, becoming more personalized with every use.
                </p>
              </div>

              <div className="bg-card/50 rounded-lg p-5 sm:p-6 md:p-8 border border-stitching/30">
                <h2 className="font-playfair font-bold text-xl sm:text-2xl md:text-3xl text-foreground mb-3 sm:mb-4">
                  Sustainable Practices
                </h2>
                <p className="text-muted-foreground leading-relaxed text-sm sm:text-base">
                  We're committed to sustainable and ethical production. Our leather is sourced from tanneries that 
                  meet strict environmental standards, and we minimize waste through careful planning and utilization 
                  of every piece of material.
                </p>
              </div>
            </div>

            <div className="relative">
              <div className="lg:sticky lg:top-24 space-y-4 sm:space-y-6">
                <div className="rounded-lg overflow-hidden shadow-leather">
                  <img
                    src={artisanImage}
                    alt="Artisan crafting leather"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="bg-gradient-leather rounded-lg p-5 sm:p-6 md:p-8 border border-gold/30">
                  <blockquote className="font-playfair italic text-base sm:text-lg md:text-xl text-foreground mb-3 sm:mb-4">
                    "We don't just make products. We create heirlooms that tell your story and stand the test of time."
                  </blockquote>
                  <p className="text-gold font-semibold text-sm sm:text-base">— Master Craftsman, The Bumble Studio</p>
                </div>
              </div>
            </div>
          </div>

          {/* Values Section */}
          <div className="bg-gradient-leather rounded-lg p-6 sm:p-8 md:p-12 border border-stitching/30">
            <h2 className="font-playfair font-bold text-2xl sm:text-3xl md:text-4xl text-foreground text-center mb-8 sm:mb-10 md:mb-12">
              Our Values
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8">
              <div className="text-center">
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-gold mx-auto mb-3 sm:mb-4 flex items-center justify-center shadow-emboss">
                  <span className="text-xl sm:text-2xl text-accent-foreground font-bold">Q</span>
                </div>
                <h3 className="font-playfair font-semibold text-lg sm:text-xl text-foreground mb-2">
                  Quality First
                </h3>
                <p className="text-muted-foreground text-sm sm:text-base">
                  We never compromise on materials or craftsmanship
                </p>
              </div>

              <div className="text-center">
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-gold mx-auto mb-3 sm:mb-4 flex items-center justify-center shadow-emboss">
                  <span className="text-xl sm:text-2xl text-accent-foreground font-bold">T</span>
                </div>
                <h3 className="font-playfair font-semibold text-lg sm:text-xl text-foreground mb-2">
                  Timeless Design
                </h3>
                <p className="text-muted-foreground text-sm sm:text-base">
                  Classic styles that transcend trends and seasons
                </p>
              </div>

              <div className="text-center">
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-gold mx-auto mb-3 sm:mb-4 flex items-center justify-center shadow-emboss">
                  <span className="text-xl sm:text-2xl text-accent-foreground font-bold">H</span>
                </div>
                <h3 className="font-playfair font-semibold text-lg sm:text-xl text-foreground mb-2">
                  Honest Craft
                </h3>
                <p className="text-muted-foreground text-sm sm:text-base">
                  Traditional techniques with modern quality standards
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default About;
