// src/components/ProtectedRoute.tsx
import { Navigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import React from "react";

export default function ProtectedRoute({ children }: { children: JSX.Element }) {
  const [isLoading, setIsLoading] = React.useState(true);
  const [isAuthenticated, setIsAuthenticated] = React.useState(false);

  React.useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setIsAuthenticated(!!data.session);
      setIsLoading(false);
    });
  }, []);

  if (isLoading) return <div>Loading...</div>;

  return isAuthenticated ? children : <Navigate to="/login" replace />;
}
