import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { AlertTriangle, CheckCircle, AlertCircle, Upload, Shield } from 'lucide-react';

export default function Result() {
  // Mock data - in real app, this would come from detection API
  const hasResult = false; // Set to true to see sample result

  const sampleResult = {
    isAuthentic: false,
    confidence: 87.5,
    detectedIssues: [
      'Asymmetric facial features detected',
      'Inconsistent skin texture patterns',
      'Unusual color gradients in facial region'
    ],
    timestamp: new Date().toLocaleString()
  };

  if (!hasResult) {
    return (
      <div className="min-h-screen bg-gradient-subtle py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <Card className="p-12 bg-card border-2 border-border shadow-xl text-center">
            <div className="mb-6">
              <div className="inline-flex p-5 rounded-2xl bg-muted">
                <AlertCircle className="h-16 w-16 text-muted-foreground" />
              </div>
            </div>
            <h1 className="text-4xl font-bold text-foreground mb-4">No Analysis Yet</h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Upload an image to see detection results. Our AI will analyze it and provide detailed insights about potential face morphing.
            </p>
            <Link to="/upload">
              <Button size="lg" className="text-lg px-8 py-6">
                <Upload className="mr-2 h-5 w-5" />
                Upload Image Now
              </Button>
            </Link>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-subtle py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Result Header */}
        <Card className="p-8 bg-card border-2 border-border shadow-xl">
          <div className="flex items-start gap-6">
            <div className={`p-4 rounded-2xl ${sampleResult.isAuthentic ? 'bg-green-500/10' : 'bg-destructive/10'}`}>
              {sampleResult.isAuthentic ? (
                <CheckCircle className="h-12 w-12 text-green-500" />
              ) : (
                <AlertTriangle className="h-12 w-12 text-destructive" />
              )}
            </div>
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-foreground mb-2">
                {sampleResult.isAuthentic ? 'Authentic Image' : 'Potential Morphing Detected'}
              </h1>
              <p className="text-muted-foreground">
                Analysis completed on {sampleResult.timestamp}
              </p>
            </div>
          </div>
        </Card>

        {/* Confidence Score */}
        <Card className="p-8 bg-card border-2 border-border shadow-xl">
          <h2 className="text-2xl font-bold text-foreground mb-4">Confidence Score</h2>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Detection Confidence</span>
              <span className="text-2xl font-bold text-foreground">{sampleResult.confidence}%</span>
            </div>
            <Progress value={sampleResult.confidence} className="h-3" />
            <p className="text-sm text-muted-foreground">
              Our model is {sampleResult.confidence}% confident in this assessment
            </p>
          </div>
        </Card>

        {/* Detected Issues */}
        {!sampleResult.isAuthentic && (
          <Card className="p-8 bg-card border-2 border-border shadow-xl">
            <h2 className="text-2xl font-bold text-foreground mb-4">Detected Issues</h2>
            <ul className="space-y-3">
              {sampleResult.detectedIssues.map((issue, index) => (
                <li key={index} className="flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 text-destructive mt-0.5 flex-shrink-0" />
                  <span className="text-muted-foreground">{issue}</span>
                </li>
              ))}
            </ul>
          </Card>
        )}

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4">
          <Link to="/upload" className="flex-1">
            <Button size="lg" className="w-full">
              <Upload className="mr-2 h-5 w-5" />
              Analyze Another Image
            </Button>
          </Link>
          <Link to="/how-it-works" className="flex-1">
            <Button variant="outline" size="lg" className="w-full">
              <Shield className="mr-2 h-5 w-5" />
              Learn More
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
