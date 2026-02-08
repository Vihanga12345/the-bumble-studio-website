import { Link } from "react-router-dom";

const TikTokIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className="w-5 h-5"
  >
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
  </svg>
);

const Footer = () => {
  return (
    <footer className="bg-gradient-leather border-t border-stitching/30 mt-12 sm:mt-16 md:mt-20">
      <div className="container mx-auto px-4 sm:px-6 py-8 sm:py-10 md:py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 sm:gap-10 md:gap-12">
          <div>
            <h3 className="font-playfair font-semibold text-lg sm:text-xl text-foreground mb-3 sm:mb-4">
              The Bumble Studio
            </h3>
            <p className="text-muted-foreground text-xs sm:text-sm leading-relaxed">
              Crafting timeless leather goods with traditional techniques, sustainable practices, and modern quality standards. Each piece tells a story.
            </p>
          </div>
          
          <div>
            <h4 className="font-playfair font-semibold text-base sm:text-lg text-foreground mb-3 sm:mb-4">Quick Links</h4>
            <div className="flex flex-col gap-2">
              <Link to="/products" className="text-muted-foreground hover:text-gold transition-colors text-xs sm:text-sm">
                Shop All Products
              </Link>
              <Link to="/about" className="text-muted-foreground hover:text-gold transition-colors text-xs sm:text-sm">
                Our Story
              </Link>
              <Link to="/see-your-order" className="text-muted-foreground hover:text-gold transition-colors text-xs sm:text-sm">
                See Your Order
              </Link>
            </div>
          </div>
          
          <div className="sm:col-span-2 md:col-span-1">
            <h4 className="font-playfair font-semibold text-base sm:text-lg text-foreground mb-3 sm:mb-4">Follow Us</h4>
            <div className="flex gap-4">
              <a 
                href="https://www.tiktok.com/@autumnleathers?_r=1&_t=ZS-91hZ3ffAtBk" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="w-10 h-10 sm:w-12 sm:h-12 rounded bg-secondary flex items-center justify-center text-gold hover:bg-gold hover:text-accent-foreground transition-all duration-300 shadow-emboss"
                aria-label="Follow us on TikTok"
              >
                <TikTokIcon />
              </a>
            </div>
          </div>
        </div>
        
        <div className="border-t border-stitching/20 mt-6 sm:mt-8 pt-6 sm:pt-8 text-center">
          <p className="text-muted-foreground text-xs sm:text-sm">
            &copy; 2025 The Bumble Studio. Handcrafted with passion and care. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
