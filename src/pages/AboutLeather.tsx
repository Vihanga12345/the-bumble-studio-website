import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

// Redirect to About page (leather tab is integrated there)
const AboutLeather = () => {
  const navigate = useNavigate();
  useEffect(() => { navigate("/about", { replace: true }); }, [navigate]);
  return null;
};

export default AboutLeather;
