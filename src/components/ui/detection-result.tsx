import { Card } from './card';
import { Badge } from './badge';
import { CheckCircle, AlertTriangle, Shield, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DetectionResultProps {
  result: 'real' | 'morphed' | null;
  confidence: number;
  processingTime?: number;
}

export function DetectionResult({ result, confidence, processingTime }: DetectionResultProps) {
  if (!result) return null;

  const isReal = result === 'real';
  const confidencePercentage = Math.round(confidence * 100);

  return (
    <Card className="bg-white border-0 shadow-md">
      <div className="p-8">
        <div className="flex items-center gap-4 mb-6">
          {isReal ? (
            <div className="p-3 rounded-xl bg-green-50">
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          ) : (
            <div className="p-3 rounded-xl bg-amber-50">
              <AlertTriangle className="h-8 w-8 text-amber-600" />
            </div>
          )}
          <div>
            <h3 className="text-2xl font-bold text-foreground">
              {isReal ? 'Authentic Face' : 'Morphing Detected'}
            </h3>
            <p className="text-sm text-foreground/60 mt-1">
               Analysis Complete
            </p>
          </div>
        </div>

        <div className="space-y-6">

          <div className="grid grid-cols-2 gap-6">
            <div className="flex items-center gap-3 p-4 rounded-xl bg-gray-50">
              <Shield className="h-5 w-5 text-primary" />
              <div>
                <p className="text-xs text-foreground/60 font-medium">Status</p>
                <p className="font-semibold text-foreground">
                  {isReal ? 'Verified' : 'Suspicious'}
                </p>
              </div>
            </div>
            {processingTime && (
              <div className="flex items-center gap-3 p-4 rounded-xl bg-gray-50">
                <Zap className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-xs text-foreground/60 font-medium">Processing Time</p>
                  <p className="font-semibold text-foreground">
                    {processingTime.toFixed(1)}s
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className={cn(
            "p-5 rounded-xl border-2",
            isReal 
              ? "bg-green-50 border-green-200" 
              : "bg-amber-50 border-amber-200"
          )}>
            <p className="text-sm text-foreground leading-relaxed">
              {isReal 
                ? "✓ This appears to be an authentic, unmodified face image with natural features and consistent lighting patterns."
                : "⚠ This image shows signs of digital manipulation or morphing. Facial features may be artificially altered and blended."
              }
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
}