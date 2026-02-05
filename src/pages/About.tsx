import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import artisanImage from "@/assets/artisan-work.jpg";

const About = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="pt-32 pb-20">
        <div className="container mx-auto px-6">
          {/* Hero Section */}
          <div className="text-center mb-16">
            <h1 className="font-playfair font-bold text-5xl md:text-6xl text-foreground mb-6">
              Our Story
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              A legacy of craftsmanship, quality, and dedication to creating leather goods that stand the test of time
            </p>
          </div>

          {/* Main Content */}
          <div className="grid lg:grid-cols-2 gap-12 mb-20">
            <div className="space-y-6">
              <div className="bg-card/50 rounded-lg p-8 border border-stitching/30">
                <h2 className="font-playfair font-bold text-3xl text-foreground mb-4">
                  Founded on Tradition
                </h2>
                <p className="text-muted-foreground leading-relaxed">
                  The Bumble Studio was born from a simple belief: that quality craftsmanship never goes out of style. 
                  For over three decades, we've been creating leather goods using traditional techniques passed down 
                  through generations of skilled artisans. Our workshop combines old-world methods with modern 
                  quality standards to create pieces that truly stand the test of time.
                </p>
              </div>

              <div className="bg-card/50 rounded-lg p-8 border border-stitching/30">
                <h2 className="font-playfair font-bold text-3xl text-foreground mb-4">
                  Handcrafted Excellence
                </h2>
                <p className="text-muted-foreground leading-relaxed">
                  Every piece that leaves our workshop is a testament to meticulous attention to detail. Our artisans 
                  carefully select the finest full-grain Italian leather, hand-cut each piece, and use traditional 
                  saddle-stitching techniques that ensure durability. Each product develops a unique, beautiful 
                  patina over time, becoming more personalized with every use.
                </p>
              </div>

              <div className="bg-card/50 rounded-lg p-8 border border-stitching/30">
                <h2 className="font-playfair font-bold text-3xl text-foreground mb-4">
                  Sustainable Practices
                </h2>
                <p className="text-muted-foreground leading-relaxed">
                  We're committed to sustainable and ethical production. Our leather is sourced from tanneries that 
                  meet strict environmental standards, and we minimize waste through careful planning and utilization 
                  of every piece of material.
                </p>
              </div>
            </div>

            <div className="relative">
              <div className="sticky top-32">
                <div className="rounded-lg overflow-hidden shadow-leather">
                  <img
                    src={artisanImage}
                    alt="Artisan crafting leather"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="mt-6 bg-gradient-leather rounded-lg p-8 border border-gold/30">
                  <blockquote className="font-playfair italic text-xl text-foreground mb-4">
                    "We don't just make products. We create heirlooms that tell your story and stand the test of time."
                  </blockquote>
                  <p className="text-gold font-semibold">— Master Craftsman, The Bumble Studio</p>
                </div>
              </div>
            </div>
          </div>

          {/* Values Section */}
          <div className="bg-gradient-leather rounded-lg p-12 border border-stitching/30">
            <h2 className="font-playfair font-bold text-4xl text-foreground text-center mb-12">
              Our Values
            </h2>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="w-16 h-16 rounded-full bg-gradient-gold mx-auto mb-4 flex items-center justify-center shadow-emboss">
                  <span className="text-2xl text-accent-foreground font-bold">Q</span>
                </div>
                <h3 className="font-playfair font-semibold text-xl text-foreground mb-2">
                  Quality First
                </h3>
                <p className="text-muted-foreground">
                  We never compromise on materials or craftsmanship
                </p>
              </div>

              <div className="text-center">
                <div className="w-16 h-16 rounded-full bg-gradient-gold mx-auto mb-4 flex items-center justify-center shadow-emboss">
                  <span className="text-2xl text-accent-foreground font-bold">T</span>
                </div>
                <h3 className="font-playfair font-semibold text-xl text-foreground mb-2">
                  Timeless Design
                </h3>
                <p className="text-muted-foreground">
                  Classic styles that transcend trends and seasons
                </p>
              </div>

              <div className="text-center">
                <div className="w-16 h-16 rounded-full bg-gradient-gold mx-auto mb-4 flex items-center justify-center shadow-emboss">
                  <span className="text-2xl text-accent-foreground font-bold">H</span>
                </div>
                <h3 className="font-playfair font-semibold text-xl text-foreground mb-2">
                  Honest Craft
                </h3>
                <p className="text-muted-foreground">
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
