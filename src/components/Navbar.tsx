// src/components/Navbar.tsx
import { Link, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

export default function Navbar() {
  const location = useLocation();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    // Initial user fetch
    supabase.auth.getUser().then(({ data }) => {
      setUser(data?.user ?? null);
    });

    // Listen for login/logout changes
    const { data: authListener } = supabase.auth.onAuthStateChange(() => {
      supabase.auth.getUser().then(({ data }) => {
        setUser(data?.user ?? null);
      });
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  const isActive = (path: string) => location.pathname === path;
  const userInitial = user?.email?.[0]?.toUpperCase();

  return (
    <nav className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-2 hover:opacity-80 transition-opacity"
          >
            <span className="font-bold text-xl text-foreground">
              MorphDetect
            </span>
          </Link>

          {/* Navigation */}
          <div className="hidden md:flex items-center gap-8">
            <Link
              to="/"
              className={`text-sm font-medium transition-colors hover:text-primary ${
                isActive("/") ? "text-primary" : "text-muted-foreground"
              }`}
            >
              Home
            </Link>

            <Link
              to="/how-it-works"
              className={`text-sm font-medium transition-colors hover:text-primary ${
                isActive("/how-it-works")
                  ? "text-primary"
                  : "text-muted-foreground"
              }`}
            >
              How It Works
            </Link>

            <Link
              to="/upload"
              className={`text-sm font-medium transition-colors hover:text-primary ${
                isActive("/upload")
                  ? "text-primary"
                  : "text-muted-foreground"
              }`}
            >
              Upload
            </Link>

            {/* ✅ New History link */}
            <Link
              to="/history"
              className={`text-sm font-medium transition-colors hover:text-primary ${
                isActive("/history")
                  ? "text-primary"
                  : "text-muted-foreground"
              }`}
            >
              History
            </Link>
          </div>

          {/* Right Section */}
          <div className="flex items-center gap-3">
            {user ? (
              <div
                title={user.email}
                className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-bold cursor-pointer"
              >
                {userInitial}
              </div>
            ) : (
              <>
                <Link to="/login">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-sm font-medium"
                  >
                    Log In
                  </Button>
                </Link>
                <Link to="/signup">
                  <Button size="sm" className="text-sm font-medium">
                    Sign Up
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
