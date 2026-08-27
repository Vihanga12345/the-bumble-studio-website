import { useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { CartProvider } from "@/contexts/CartContext";
import Index from "./pages/Index";
import Products from "./pages/Products";
import ProductDetail from "./pages/ProductDetail";
import About from "./pages/About";
import AboutLeather from "./pages/AboutLeather";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import TermsAndConditions from "./pages/TermsAndConditions";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import RefundPolicy from "./pages/RefundPolicy";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);
  return null;
};

const WA_NUMBER = "94769876880";

const WhatsAppButton = () => (
  <a
    href={`https://wa.me/${WA_NUMBER}`}
    target="_blank"
    rel="noopener noreferrer"
    aria-label="Chat on WhatsApp"
    style={{
      position:"fixed",
      bottom:28,
      right:28,
      zIndex:9999,
      width:56,
      height:56,
      borderRadius:"50%",
      background:"#25D366",
      display:"flex",
      alignItems:"center",
      justifyContent:"center",
      boxShadow:"0 4px 20px rgba(37,211,102,0.45)",
      transition:"transform .2s ease, box-shadow .2s ease",
      textDecoration:"none",
    }}
    onMouseEnter={e => {
      (e.currentTarget as HTMLElement).style.transform = "scale(1.12)";
      (e.currentTarget as HTMLElement).style.boxShadow = "0 6px 28px rgba(37,211,102,0.65)";
    }}
    onMouseLeave={e => {
      (e.currentTarget as HTMLElement).style.transform = "scale(1)";
      (e.currentTarget as HTMLElement).style.boxShadow = "0 4px 20px rgba(37,211,102,0.45)";
    }}
  >
    {/* WhatsApp SVG icon */}
    <svg viewBox="0 0 32 32" width="30" height="30" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="16" cy="16" r="16" fill="#25D366"/>
      <path
        d="M16.002 6.4c-5.298 0-9.6 4.3-9.6 9.6 0 1.693.444 3.28 1.215 4.658L6.4 25.6l5.11-1.188a9.561 9.561 0 0 0 4.492 1.118c5.298 0 9.6-4.3 9.6-9.6s-4.302-9.53-9.6-9.53zm5.458 13.312c-.22.617-1.312 1.193-1.791 1.224-.457.03-.463.354-2.918-.657-2.824-1.172-4.523-4.11-4.658-4.298-.136-.187-1.097-1.497-1.046-2.826.051-1.329.74-1.946 1.003-2.21.264-.264.572-.33.763-.33l.547.011c.176.008.413-.067.646.51.243.598.82 2.002.893 2.148.073.146.12.318.022.516-.099.198-.148.32-.292.493-.144.173-.303.386-.432.518-.143.146-.293.305-.127.598.167.293.74 1.257 1.593 2.037 1.095 1.003 2.015 1.312 2.308 1.458.293.146.463.12.634-.073.17-.194.727-.847.92-1.14.193-.292.385-.243.647-.146.262.097 1.668.788 1.954.933.286.145.477.218.547.34.07.12.07.7-.15 1.317z"
        fill="white"
      />
    </svg>
  </a>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <CartProvider>
        <Toaster />
        <Sonner />
        <WhatsAppButton />
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/products" element={<Products />} />
            <Route path="/product/:id" element={<ProductDetail />} />
            <Route path="/about" element={<About />} />
            <Route path="/about-leather" element={<AboutLeather />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/terms-and-conditions" element={<TermsAndConditions />} />
            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
            <Route path="/refund-policy" element={<RefundPolicy />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
