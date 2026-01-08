import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Loader2,
  Upload,
  History,
  LogOut,
  Shield,
  Cpu,
  Eye,
  CheckCircle2,
} from "lucide-react";
import { motion } from "framer-motion";

export default function Home() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) navigate("/login");
      else setUser(data.session.user);
      setLoading(false);
    });
  }, [navigate]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#faf5ff]">
        <Loader2 className="animate-spin h-10 w-10 text-slate-700" />
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-[#faf5ff] via-[#f3e8ff] to-[#ede9fe] text-slate-900">
      <div className="absolute inset-0 bg-gradient-to-tr from-white/60 to-transparent pointer-events-none" />

      {/* ================= NAVBAR ================= */}
      <header className="relative z-10 flex justify-between items-center px-10 py-6 bg-white/70 backdrop-blur border-b border-slate-200">
        <h1 className="text-xl font-bold tracking-wide"></h1>

        <div className="flex items-center gap-6">
          <span className="text-sm text-slate-500">{user.email}</span>
          <Button
            variant="outline"
            onClick={handleLogout}
            className="border-red-400 text-red-500 hover:bg-red-500 hover:text-white"
          >
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </Button>
        </div>
      </header>

      {/* ================= HERO CENTER ================= */}
      <main className="relative z-10 max-w-7xl mx-auto px-6 py-24">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="flex flex-col items-center justify-center text-center"
        >
          <h2 className="text-6xl font-extrabold mb-6">
            Face Morphing Detection
          </h2>

          <p className="text-slate-600 text-lg max-w-2xl mb-10">
            Detect digitally morphed and manipulated facial images using
            advanced deep learning models with high accuracy and
            explainability.
          </p>

          <div className="flex gap-4 mb-10">
            <Button
              onClick={() => navigate("/upload")}
              className="h-14 px-8 text-lg bg-purple-600 hover:bg-purple-700 text-white"
            >
              <Upload className="mr-2" />
              Upload Image
            </Button>

            <Button
              onClick={() => navigate("/history")}
              variant="outline"
              className="h-14 px-8 text-lg border-slate-300 hover:bg-slate-100"
            >
              <History className="mr-2" />
              View History
            </Button>
          </div>

          <div className="flex gap-8 text-sm text-slate-600">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="text-green-600 h-4 w-4" />
              Secure
            </span>
            <span className="flex items-center gap-2">
              <CheckCircle2 className="text-green-600 h-4 w-4" />
              High Accuracy
            </span>
          </div>
        </motion.div>

        {/* ================= FEATURES ================= */}
        <div className="mt-24 grid gap-6 md:grid-cols-3">
          {[
            {
              icon: Eye,
              title: "Morph Detection",
              desc: "Identifies blended facial features using pixel-level forensic analysis.",
            },
            {
              icon: Cpu,
              title: "AI Engine",
              desc: "Deep learning models trained on real and morphed facial datasets.",
            },
            {
              icon: Shield,
              title: "Forensic-Ready",
              desc: "Designed for security systems, identity verification, and research.",
            },
          ].map((f, i) => (
            <motion.div key={i} whileHover={{ scale: 1.03 }}>
              <Card className="bg-white/80 backdrop-blur-xl border border-slate-200 shadow-xl rounded-2xl">
                <CardContent className="p-6 text-center">
                  <f.icon className="h-8 w-8 text-purple-600 mb-4 mx-auto" />
                  <h3 className="text-xl font-semibold mb-2">
                    {f.title}
                  </h3>
                  <p className="text-slate-600">{f.desc}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </main>

      {/* ================= FOOTER ================= */}
      <footer className="relative z-10 border-t border-slate-200 py-6 text-center text-sm text-slate-500">
        © 2026 FaceMorphAI • AI & DS Final Year Project • VTU
      </footer>
    </div>
  );
}
