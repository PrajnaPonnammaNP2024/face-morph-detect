// src/components/FaceMorphingDetector.tsx
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { UploadZone } from "@/components/ui/upload-zone";
import { DetectionResult } from "@/components/ui/detection-result";
import {
  detectFaceMorphing,
  DetectionResult as DetectionResultType,
} from "@/lib/face-detection";
import { RotateCcw, Shield, Cpu, Zap } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

export default function FaceMorphingDetector() {
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [detectionResult, setDetectionResult] =
    useState<DetectionResultType | null>(null);
  const { toast } = useToast();

  async function saveDetectionHistory(options: {
    userId: string;
    imageUrl: string;
    result: DetectionResultType;
  }) {
    const { userId, imageUrl, result } = options;

    const { data, error } = await supabase
      .from("Detection")
      .insert({
        user_id: userId,
        image_url: imageUrl, // public HTTP URL from Storage
        result_json: result,
      })
      .select();

    console.log("Supabase insert data:", data);
    console.log("Supabase insert error:", error);
    if (error) {
      console.error("Failed to save history", error.message);
      throw error;
    }
  }

  const handleImageUpload = async (file: File) => {
    if (file.size > 10 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please upload an image smaller than 10MB",
        variant: "destructive",
      });
      return;
    }

    // Local preview only
    const localPreviewUrl = URL.createObjectURL(file);
    setUploadedImage(localPreviewUrl);
    setDetectionResult(null);
    setIsAnalyzing(true);

    try {
      toast({
        title: "Analysis started",
        description:
          "AI is analyzing your image for morphing detection...",
      });

      // 1) Run detection
      const result = await detectFaceMorphing(file);
      setDetectionResult(result);

      // 2) Get logged‑in user
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) {
        console.error("Auth getUser error:", userError);
      }

      if (user) {
        console.log("Current user:", user.id);

        // 3) Upload image file to Storage bucket
        // NOTE: change "detections" here if your bucket name is different
        const bucketName = "detections";

        const fileExt = file.name.split(".").pop() || "jpg";
        const filePath = `user-${user.id}/${Date.now()}.${fileExt}`;
        console.log("Uploading to bucket:", bucketName, "path:", filePath);

        const { data: uploadData, error: uploadError } =
          await supabase.storage
            .from(bucketName)
            .upload(filePath, file, {
              contentType: file.type || "image/jpeg",
              upsert: false,
            });

        console.log("Upload result data:", uploadData);
        console.log("Upload result error:", uploadError);

        if (uploadError) {
          console.error("Image upload error:", uploadError);
          toast({
            title: "Upload failed",
            description: uploadError.message ?? "Could not upload image",
            variant: "destructive",
          });
        } else {
          // 4) Get public URL
          const { data: publicData } = supabase.storage
            .from(bucketName)
            .getPublicUrl(filePath);

          const publicUrl = publicData.publicUrl;
          console.log("Public URL:", publicUrl);

          // 5) Save detection row with real image URL
          await saveDetectionHistory({
            userId: user.id,
            imageUrl: publicUrl,
            result,
          });

          console.log("✅ History saved for user:", user.id);
        }
      } else {
        console.log("⚠️ No user logged in - history not saved");
      }

      toast({
        title: "Analysis complete",
        description: `Detection result: ${
          result.result === "real" ? "Authentic" : "Morphed"
        } (${Math.round(result.confidence * 100)}% confidence)`,
        variant: result.result === "real" ? "default" : "destructive",
      });
    } catch (error) {
      console.error("Detection failed:", error);
      toast({
        title: "Analysis failed",
        description:
          "An error occurred during analysis. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleClearImage = () => {
    if (uploadedImage) {
      URL.revokeObjectURL(uploadedImage);
    }
    setUploadedImage(null);
    setDetectionResult(null);
  };

  const handleNewAnalysis = () => {
    handleClearImage();
  };

  return (
    <div className="min-h-screen bg-gradient-subtle py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        
        {/* Main Card Container */}
        <div className="bg-card border-2 border-border rounded-3xl shadow-xl overflow-hidden">
          <div className="p-8 lg:p-12">
            {/* Feature Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
              <Card className="p-6 bg-accent/50 border-0 shadow-md hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                <div className="mb-5">
                  <div className="inline-flex p-3 rounded-xl bg-primary/10">
                    <Cpu className="h-6 w-6 text-primary" />
                  </div>
                </div>
                <h3 className="font-semibold text-foreground mb-3 text-lg">
                  AI-Powered Detection
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Advanced machine learning models analyze facial features and
                  detect digital manipulation with precision.
                </p>
              </Card>

              <Card className="p-6 bg-accent/50 border-0 shadow-md hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                <div className="mb-5">
                  <div className="inline-flex p-3 rounded-xl bg-primary/10">
                    <Zap className="h-6 w-6 text-primary" />
                  </div>
                </div>
                <h3 className="font-semibold text-foreground mb-3 text-lg">
                  Real-time Analysis
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Get instant results with confidence scores and comprehensive
                  analysis reports in seconds.
                </p>
              </Card>

              <Card className="p-6 bg-accent/50 border-0 shadow-md hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                <div className="mb-5">
                  <div className="inline-flex p-3 rounded-xl bg-primary/10">
                    <Shield className="h-6 w-6 text-primary" />
                  </div>
                </div>
                <h3 className="font-semibold text-foreground mb-3 text-lg">
                  Secure & Private
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  All processing happens locally in your browser. Your images
                  never leave your device.
                </p>
              </Card>
            </div>

            {/* Upload Zone */}
            <UploadZone
              onImageUpload={handleImageUpload}
              isAnalyzing={isAnalyzing}
              uploadedImage={uploadedImage}
              onClearImage={handleClearImage}
            />

            {/* Detection Results */}
            {detectionResult && (
              <div className="space-y-8 mt-10">
                <DetectionResult
                  result={detectionResult.result}
                  confidence={detectionResult.confidence}
                  processingTime={detectionResult.processingTime}
                />

                <div className="flex justify-center pt-4">
                  <Button
                    onClick={handleNewAnalysis}
                    size="lg"
                    className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-md hover:shadow-lg transition-all"
                  >
                    <RotateCcw className="mr-2 h-5 w-5" />
                    Analyze New Image
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
