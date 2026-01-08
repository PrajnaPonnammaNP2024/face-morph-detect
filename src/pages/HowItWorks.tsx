import { Card } from '@/components/ui/card';
import { Upload, Cpu, Shield, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

export default function HowItWorks() {
  return (
    <div className="min-h-screen bg-gradient-subtle py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-foreground mb-6">How It Works</h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Our advanced model detection system uses state-of-the-art machine learning to identify morphed facial images
          </p>
        </div>

        {/* Process Steps */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
          <Card className="p-8 bg-card border-2 border-border shadow-lg text-center relative">
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground w-8 h-8 rounded-full flex items-center justify-center font-bold">
              1
            </div>
            <div className="mb-6 mt-4">
              
            </div>
            <h3 className="text-2xl font-semibold text-foreground mb-4">Upload Image</h3>
            <p className="text-muted-foreground leading-relaxed">
              Upload the facial image you want to verify. Supports JPG, PNG, and other common formats
            </p>
          </Card>

          <Card className="p-8 bg-card border-2 border-border shadow-lg text-center relative">
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground w-8 h-8 rounded-full flex items-center justify-center font-bold">
              2
            </div>
            <div className="mb-6 mt-4">
              
            </div>
            <h3 className="text-2xl font-semibold text-foreground mb-4">Analysis</h3>
            <p className="text-muted-foreground leading-relaxed">
              Our models analyze facial features, texture patterns, and detect manipulation artifacts
            </p>
          </Card>

          <Card className="p-8 bg-card border-2 border-border shadow-lg text-center relative">
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground w-8 h-8 rounded-full flex items-center justify-center font-bold">
              3
            </div>
            <div className="mb-6 mt-4">
              
            </div>
            <h3 className="text-2xl font-semibold text-foreground mb-4">Get Results</h3>
            <p className="text-muted-foreground leading-relaxed">
              Receive instant results with confidence scores and detailed analysis reports
            </p>
          </Card>
        </div>

        {/* Technology Details */}
        <div className="bg-card border-2 border-border rounded-3xl p-10 shadow-xl mb-12">
          <h2 className="text-3xl font-bold text-foreground mb-8 text-center">The Technology Behind Detection</h2>
          
          <div className="space-y-6">
            <div className="flex gap-4">
              <div className="flex-shrink-0">
                <div className="w-3 h-3 rounded-full bg-primary mt-2"></div>
              </div>
              <div>
                <h3 className="text-xl font-semibold text-foreground mb-2">Deep Learning Neural Networks</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Our system employs advanced convolutional neural networks trained on millions of authentic and morphed images to identify subtle manipulation patterns
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0">
                <div className="w-3 h-3 rounded-full bg-primary mt-2"></div>
              </div>
              <div>
                <h3 className="text-xl font-semibold text-foreground mb-2">Texture Analysis</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Analyzes micro-patterns in skin texture, facial landmarks, and image artifacts that are invisible to the human eye but reveal digital manipulation
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0">
                <div className="w-3 h-3 rounded-full bg-primary mt-2"></div>
              </div>
              <div>
                <h3 className="text-xl font-semibold text-foreground mb-2">Real-time Processing</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Optimized algorithms provide instant results without compromising accuracy, processing images in seconds directly in your browser
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0">
                <div className="w-3 h-3 rounded-full bg-primary mt-2"></div>
              </div>
              <div>
                <h3 className="text-xl font-semibold text-foreground mb-2">Privacy Protection</h3>
                <p className="text-muted-foreground leading-relaxed">
                  All processing happens locally in your browser using WebAssembly and TensorFlow.js. Your images never leave your device
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center">
          <h3 className="text-2xl font-bold text-foreground mb-4">Ready to Try It?</h3>
          <p className="text-muted-foreground mb-6">Start detecting morphed images now</p>
          <Link to="/upload">
            <Button size="lg" className="text-lg px-8 py-6">
              Upload Your Image
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
