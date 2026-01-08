import { useState, useCallback } from 'react';
import { Card } from './card';
import { Button } from './button';
import { Upload, X, Image as ImageIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface UploadZoneProps {
  onImageUpload: (file: File) => void;
  isAnalyzing?: boolean;
  uploadedImage?: string | null;
  onClearImage?: () => void;
}

export function UploadZone({ 
  onImageUpload, 
  isAnalyzing = false, 
  uploadedImage, 
  onClearImage 
}: UploadZoneProps) {
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = Array.from(e.dataTransfer.files);
    const imageFile = files.find(file => file.type.startsWith('image/'));
    
    if (imageFile) {
      onImageUpload(imageFile);
    }
  }, [onImageUpload]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      onImageUpload(file);
    }
  }, [onImageUpload]);

  if (uploadedImage) {
    return (
      <Card className="relative overflow-hidden bg-gradient-cyber border-cyber-primary/20">
        <div className="relative">
          <img 
            src={uploadedImage} 
            alt="Uploaded for analysis" 
            className="w-full h-64 object-cover"
          />
          {!isAnalyzing && onClearImage && (
            <Button
              variant="destructive"
              size="icon"
              className="absolute top-2 right-2 h-8 w-8"
              onClick={onClearImage}
            >
              <X className="h-4 w-4" />
            </Button>
          )}
          {isAnalyzing && (
            <div className="absolute inset-0 bg-background/80 flex items-center justify-center">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-cyber-primary border-t-transparent mx-auto mb-4"></div>
                <p className="text-foreground font-medium">Analyzing Face...</p>
              </div>
            </div>
          )}
        </div>
      </Card>
    );
  }

  return (
    <Card 
      className={cn(
        "border-2 border-dashed transition-all duration-300 cursor-pointer",
        "bg-gradient-to-br from-background to-secondary/20",
        "hover:border-cyber-primary/50 hover:shadow-glow",
        isDragOver && "border-cyber-primary bg-cyber-primary/5 shadow-glow"
      )}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div className="p-12 text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-primary">
          {isDragOver ? (
            <Upload className="h-8 w-8 text-white animate-bounce" />
          ) : (
            <ImageIcon className="h-8 w-8 text-white" />
          )}
        </div>
        
        <h3 className="mb-2 text-xl font-semibold text-foreground">
          {isDragOver ? 'Drop your image here' : 'Upload Face Image'}
        </h3>
        
        <p className="mb-6 text-muted-foreground">
          Drag and drop an image file or click to browse
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button 
            variant="default" 
            className="bg-gradient-primary hover:opacity-90 transition-opacity"
            onClick={() => document.getElementById('file-input')?.click()}
          >
            <Upload className="mr-2 h-4 w-4" />
            Choose File
          </Button>
        </div>
        
        <input
          id="file-input"
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          className="hidden"
        />
        
        <p className="mt-4 text-sm text-muted-foreground">
          Supports JPG, PNG, WEBP up to 10MB
        </p>
      </div>
    </Card>
  );
}