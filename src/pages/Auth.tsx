import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, CheckCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import heroImage from "@/assets/hero-leather.jpg";

const Auth = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setError(error.message);
        toast.error(error.message);
        return;
      }

      if (data.user) {
        toast.success("Logged in successfully!");
        navigate("/");
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "An error occurred during login";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    // Validation
    if (!name.trim()) {
      setError("Please enter your name");
      setLoading(false);
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long");
      setLoading(false);
      return;
    }

    try {
      // Create auth user
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: name,
          },
        },
      });

      if (signUpError) {
        setError(signUpError.message);
        toast.error(signUpError.message);
        return;
      }

      if (data.user) {
        // Create customer record in the database
        const { error: customerError } = await supabase
          .from('customers')
          .insert({
            name: name,
            email: email,
            telephone: '',
            address: '',
          });

        if (customerError) {
          console.error("Error creating customer record:", customerError);
          // Don't show this error to user as auth was successful
        }

        setSuccess("Account created successfully! Please check your email to verify your account.");
        toast.success("Account created! Please verify your email.");
        
        // Clear form
        setName("");
        setEmail("");
        setPassword("");
        
        // Redirect to login tab after 2 seconds
        setTimeout(() => {
          const loginTab = document.querySelector('[value="login"]') as HTMLElement;
          loginTab?.click();
        }, 2000);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "An error occurred during registration";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Left side - Form */}
      <div className="flex items-center justify-center px-6 py-12 bg-background">
        <div className="w-full max-w-md">
          <Link to="/" className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 rounded bg-gradient-gold flex items-center justify-center shadow-emboss">
              <span className="font-playfair font-bold text-accent-foreground text-2xl">H</span>
            </div>
            <span className="font-playfair font-semibold text-2xl text-foreground">
              Heritage Leather
            </span>
          </Link>

          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-card border border-stitching mb-8">
              <TabsTrigger value="login" className="data-[state=active]:bg-gradient-gold data-[state=active]:text-accent-foreground">
                Login
              </TabsTrigger>
              <TabsTrigger value="register" className="data-[state=active]:bg-gradient-gold data-[state=active]:text-accent-foreground">
                Register
              </TabsTrigger>
            </TabsList>

            <TabsContent value="login">
              <form onSubmit={handleLogin} className="space-y-6">
                {error && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}
                
                <div>
                  <Label htmlFor="login-email" className="text-foreground mb-2 block">
                    Email
                  </Label>
                  <Input
                    id="login-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="bg-input border-stitching focus:border-gold focus:ring-gold"
                    placeholder="your@email.com"
                    required
                    disabled={loading}
                  />
                </div>
                <div>
                  <Label htmlFor="login-password" className="text-foreground mb-2 block">
                    Password
                  </Label>
                  <Input
                    id="login-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="bg-input border-stitching focus:border-gold focus:ring-gold"
                    placeholder="••••••••"
                    required
                    disabled={loading}
                  />
                </div>
                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-gold text-accent-foreground hover:shadow-gold-glow font-playfair text-lg py-6 disabled:opacity-50"
                >
                  {loading ? "Signing In..." : "Sign In"}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="register">
              <form onSubmit={handleRegister} className="space-y-6">
                {error && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}
                
                {success && (
                  <Alert className="border-green-500 text-green-700 bg-green-50">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <AlertDescription>{success}</AlertDescription>
                  </Alert>
                )}
                
                <div>
                  <Label htmlFor="register-name" className="text-foreground mb-2 block">
                    Full Name
                  </Label>
                  <Input
                    id="register-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="bg-input border-stitching focus:border-gold focus:ring-gold"
                    placeholder="John Doe"
                    required
                    disabled={loading}
                  />
                </div>
                <div>
                  <Label htmlFor="register-email" className="text-foreground mb-2 block">
                    Email
                  </Label>
                  <Input
                    id="register-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="bg-input border-stitching focus:border-gold focus:ring-gold"
                    placeholder="your@email.com"
                    required
                    disabled={loading}
                  />
                </div>
                <div>
                  <Label htmlFor="register-password" className="text-foreground mb-2 block">
                    Password
                  </Label>
                  <Input
                    id="register-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="bg-input border-stitching focus:border-gold focus:ring-gold"
                    placeholder="••••••••"
                    required
                    minLength={6}
                    disabled={loading}
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Password must be at least 6 characters
                  </p>
                </div>
                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-gold text-accent-foreground hover:shadow-gold-glow font-playfair text-lg py-6 disabled:opacity-50"
                >
                  {loading ? "Creating Account..." : "Create Account"}
                </Button>
              </form>
            </TabsContent>
          </Tabs>

          <p className="text-center text-muted-foreground text-sm mt-8">
            By continuing, you agree to our Terms of Service and Privacy Policy.
          </p>
        </div>
      </div>

      {/* Right side - Image */}
      <div className="hidden lg:block relative">
        <img
          src={heroImage}
          alt="Leather texture"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-hero flex items-center justify-center">
          <div className="text-center px-12">
            <h2 className="font-playfair font-bold text-4xl text-foreground mb-4">
              Welcome to Heritage
            </h2>
            <p className="text-xl text-muted-foreground">
              Where craftsmanship meets timeless elegance
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;
