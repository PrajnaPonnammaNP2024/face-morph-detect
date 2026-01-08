import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Shield } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

export default function SignIn() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const signupSchema = z.object({
    email: z.string().trim().email({ message: "Invalid email address" }).max(255),
    password: z.string().min(8, { message: "Password must be at least 8 characters" }).max(128),
  });

  async function handleSignIn(e: React.FormEvent) {
    e.preventDefault();
    const parsed = signupSchema.safeParse({ email, password });

    if (!parsed.success) {
      const msg = parsed.error.issues[0]?.message ?? "Invalid inputs";
      toast({ title: "Invalid input", description: msg, variant: "destructive" });
      return;
    }

    setLoading(true);

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });

    setLoading(false);

    if (error) {
      toast({ title: "Signup failed", description: error.message, variant: "destructive" });
      return;
    }

    toast({
      title: "Verification email sent",
      description: "Check your inbox before logging in.",
    });

    setTimeout(() => navigate("/login"), 2000);
  }

  return (
    <div className="min-h-screen flex justify-center items-center p-6">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2">
            <Shield className="h-8 w-8 text-primary" />
            <span className="text-2xl font-bold">MorphDetect</span>
          </Link>
          <h2 className="text-3xl font-bold mt-3">Create Account</h2>
        </div>

        <Card className="p-8">
          <form onSubmit={handleSignIn} className="space-y-6">
            <div>
              <Label>Email Address</Label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>

            <div>
              <Label>Password</Label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
              />
            </div>

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? "Creating account..." : "Sign Up"}
            </Button>
          </form>

          <p className="mt-4 text-center text-sm">
            Already have an account?{" "}
            <Link to="/login" className="text-primary font-semibold">
              Log in
            </Link>
          </p>
        </Card>
      </div>
    </div>
  );
}
