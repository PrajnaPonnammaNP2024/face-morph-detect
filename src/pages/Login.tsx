import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Shield } from 'lucide-react';
import { z } from 'zod';
import { useToast } from '@/hooks/use-toast';
// UPDATED: use the shared supabase client
import { supabase } from "@/integrations/supabase/client";

export default function Login() {
  const loginSchema = z.object({
    email: z.string().trim().email({ message: 'Invalid email address' }).max(255),
    password: z
      .string()
      .min(8, { message: 'Password must be at least 8 characters' })
      .max(128),
  });

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      const msg = parsed.error.issues[0]?.message ?? 'Please check your inputs';
      toast({ title: 'Invalid input', description: msg, variant: 'destructive' });
      return;
    }

    setLoading(true);
    toast({ title: 'Logging in...', description: 'Please wait a moment.' });

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      console.log('supabase login data:', data);
      console.log('supabase login error:', error);

      if (error) {
        toast({
          title: 'Log in failed',
          description: error.message,
          variant: 'destructive',
        });
        return;
      }

      toast({
        title: 'Welcome back 👋',
        description: 'Redirecting to your dashboard...',
        duration: 2000,
      });

      setTimeout(() => navigate('/'), 1500);
    } catch (err: any) {
      toast({
        title: 'Unexpected error',
        description: err?.message ?? 'Please try again',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 mb-6 hover:opacity-80 transition-opacity"
          >
            <div className="p-3 rounded-xl bg-primary/10 border border-primary/20">
              <Shield className="h-8 w-8 text-primary" />
            </div>
            <span className="text-2xl font-bold text-foreground">MorphDetect</span>
          </Link>
          <h2 className="text-4xl font-bold text-foreground mb-3">Welcome Back</h2>
          <p className="text-lg text-muted-foreground">Log in to access your account</p>
        </div>

        <Card className="p-8 bg-card border-2 border-border shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Label htmlFor="email" className="text-sm font-semibold text-foreground">
                Email Address
              </Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-2 h-12 text-base"
                placeholder="you@example.com"
                required
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <Label
                  htmlFor="password"
                  className="text-sm font-semibold text-foreground"
                >
                  Password
                </Label>
                <a href="#" className="text-sm text-primary hover:underline">
                  Forgot password?
                </a>
              </div>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-12 text-base"
                placeholder="Enter your password"
                required
              />
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full h-12 text-base font-semibold shadow-lg hover:shadow-xl transition-shadow"
            >
              {loading ? 'Logging in...' : 'Log In'}
            </Button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-sm text-muted-foreground">
              Don't have an account?{' '}
              <Link to="/signup" className="text-primary font-semibold hover:underline">
                Create one now
              </Link>
            </p>
          </div>
        </Card>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Protected by enterprise-grade security
        </p>
      </div>
    </div>
  );
}
