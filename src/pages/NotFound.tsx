import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const NotFound = () => (
  <div style={{ minHeight:"100vh", background:"var(--bs-deep)" }}>
    <Navbar />
    <div style={{
      paddingTop:"var(--bs-nav-h)",
      minHeight:"calc(100vh - var(--bs-nav-h))",
      display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center",
      textAlign:"center", padding:"80px 40px",
    }}>
      <p style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:120, fontWeight:300, color:"var(--bs-gold)", opacity:.3, lineHeight:1 }}>404</p>
      <h1 style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:48, fontWeight:300, color:"var(--bs-cream)", marginBottom:12 }}>
        Page Not Found
      </h1>
      <p style={{ fontSize:14, color:"var(--bs-cream-dim)", marginBottom:36, fontWeight:300 }}>
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link to="/" className="bs-btn-primary">Back to Home</Link>
    </div>
    <Footer />
  </div>
);

export default NotFound;
