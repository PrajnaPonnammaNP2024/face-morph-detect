import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { RefreshCw, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface DetectionHistory {
  id: string;
  user_id: string;
  image_url: string | null;
  result_json: any;
  created_at: string;
}

export default function History() {
  const [history, setHistory] = useState<DetectionHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const loadHistory = async () => {
    setLoading(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        toast({
          title: "Login required",
          description: "Please log in to view your history",
        });
        setHistory([]);
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("Detection")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error loading history:", error);
        toast({
          title: "Error",
          description: "Failed to load history",
          variant: "destructive",
        });
      } else {
        // Clean up image_url so only valid URLs are used
        const cleaned =
          (data || []).map((item: any) => ({
            ...item,
            image_url:
              item.image_url &&
              typeof item.image_url === "string" &&
              item.image_url.trim() !== "" &&
              !item.image_url.startsWith("blob:")
                ? item.image_url
                : null,
          })) || [];

        setHistory(cleaned);
      }
    } catch (error) {
      console.error("History load error:", error);
      toast({
        title: "Error",
        description: "Failed to load history",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const deleteHistoryItem = async (id: string) => {
    try {
      const { error } = await supabase.from("Detection").delete().eq("id", id);
      if (!error) {
        setHistory((prev) => prev.filter((item) => item.id !== id));
        toast({
          title: "Deleted",
          description: "History item removed",
        });
      } else {
        toast({
          title: "Error",
          description: "Failed to delete item",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete item",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-subtle py-12 px-4 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-lg text-muted-foreground">
            Loading your detection history...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-subtle py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold tracking-tight text-foreground mb-4">
            Detection History
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            View all your past face morphing detection results.
          </p>
        </div>

        <div className="flex justify-between items-center mb-8">
          <div className="text-2xl font-bold text-foreground">
            {history.length} detections
          </div>
          <Button onClick={loadHistory} variant="outline">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>

        {history.length === 0 ? (
          <Card className="p-16 text-center border-2 border-dashed border-border">
            <div className="w-16 h-16 bg-muted rounded-2xl flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">📋</span>
            </div>
            <h3 className="text-2xl font-bold mb-2 text-foreground">
              No history yet
            </h3>
            <p className="text-muted-foreground mb-6">
              Run a face morphing detection to see your results here.
            </p>
            <Button asChild>
              <a href="/" className="bg-primary hover:bg-primary/90">
                Start Detection
              </a>
            </Button>
          </Card>
        ) : (
          <div className="grid gap-6">
            {history.map((item) => (
              <Card
                key={item.id}
                className="overflow-hidden shadow-lg hover:shadow-xl transition-all"
              >
                <div className="p-6">
                  <div className="flex items-start gap-6">
                    <div className="w-32 h-32 rounded-xl border-2 border-border flex-shrink-0 overflow-hidden bg-muted flex items-center justify-center">
                      {item.image_url ? (
                        <img
                          src={item.image_url}
                          alt="Detection"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.onerror = null; // prevent infinite loop
                            target.src = "/placeholder-image.png"; // make sure this exists in /public
                          }}
                        />
                      ) : (
                        <span className="text-xs text-muted-foreground px-2 text-center">
                          No image available
                        </span>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <span
                          className={`px-4 py-2 rounded-full text-sm font-semibold ${
                            item.result_json?.result === "real"
                              ? "bg-green-100 text-green-800 border border-green-200"
                              : "bg-red-100 text-red-800 border border-red-200"
                          }`}
                        >
                          {item.result_json?.result === "real"
                            ? "Authentic"
                            : "Morphed"}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          {Math.round(
                            (item.result_json?.confidence || 0) * 100
                          )}
                          % confidence
                        </span>
                      </div>

                      <p className="text-sm text-muted-foreground mb-4">
                        {new Date(item.created_at).toLocaleString()}
                      </p>

                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => deleteHistoryItem(item.id)}
                        className="w-full sm:w-auto"
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
