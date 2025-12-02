import { useState, useRef } from 'react';
import { Upload, Sparkles, Download, ImageIcon, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { generateEmoji } from '@/services/nanoBananaApi';

export default function EmojiGenerator() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [generatedEmoji, setGeneratedEmoji] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileSelect = (file: File) => {
    const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
    
    if (!validTypes.includes(file.type)) {
      toast({
        title: 'Invalid file type',
        description: 'Please upload a PNG, JPEG, or WEBP image.',
        variant: 'destructive'
      });
      return;
    }

    const maxSize = 20 * 1024 * 1024;
    if (file.size > maxSize) {
      toast({
        title: 'File too large',
        description: 'Please upload an image smaller than 20MB.',
        variant: 'destructive'
      });
      return;
    }

    setSelectedFile(file);
    setGeneratedEmoji('');
    
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreviewUrl(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleGenerate = async () => {
    if (!selectedFile) {
      toast({
        title: 'No image selected',
        description: 'Please upload a photo first.',
        variant: 'destructive'
      });
      return;
    }

    setIsGenerating(true);
    
    try {
      const emojiDataUrl = await generateEmoji(selectedFile);
      setGeneratedEmoji(emojiDataUrl);
      
      toast({
        title: 'Success! ✨',
        description: 'Your emoji has been generated!',
      });
    } catch (error) {
      console.error('Error generating emoji:', error);
      toast({
        title: 'Generation failed',
        description: error instanceof Error ? error.message : 'Failed to generate emoji. Please try again.',
        variant: 'destructive'
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = () => {
    if (!generatedEmoji) return;

    const link = document.createElement('a');
    link.href = generatedEmoji;
    link.download = `emoji-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast({
      title: 'Downloaded! 🎉',
      description: 'Your emoji has been saved.',
    });
  };

  return (
    <div className="min-h-screen bg-background p-4 xl:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8 xl:mb-12">
          <h1 className="text-3xl xl:text-5xl font-bold mb-3 xl:mb-4 handwritten flex items-center justify-center gap-2 xl:gap-3">
            <Sparkles className="w-8 h-8 xl:w-12 xl:h-12 text-doodle-yellow" />
            Emoji Generator
            <Sparkles className="w-8 h-8 xl:w-12 xl:h-12 text-doodle-pink" />
          </h1>
          <p className="text-base xl:text-lg text-muted-foreground max-w-2xl mx-auto">
            Transform your photos into fun, hand-drawn emoji stickers with exaggerated expressions!
          </p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 xl:gap-8">
          <Card className="doodle-shadow">
            <CardHeader>
              <CardTitle className="handwritten flex items-center gap-2">
                <Upload className="w-5 h-5" />
                Upload Photo
              </CardTitle>
              <CardDescription>
                Upload a photo of a person or pet to create your emoji
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-border rounded-lg p-8 xl:p-12 text-center cursor-pointer hover:border-primary transition-colors bg-muted/30"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/jpg,image/webp"
                  onChange={handleFileInputChange}
                  className="hidden"
                />
                
                {previewUrl ? (
                  <div className="space-y-4">
                    <img
                      src={previewUrl}
                      alt="Preview"
                      className="max-h-64 mx-auto rounded-lg doodle-border"
                    />
                    <p className="text-sm text-muted-foreground">
                      Click to change image
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <ImageIcon className="w-16 h-16 mx-auto text-muted-foreground" />
                    <div>
                      <p className="text-base font-medium mb-1">
                        Drop your image here
                      </p>
                      <p className="text-sm text-muted-foreground">
                        or click to browse
                      </p>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      PNG, JPEG, or WEBP (max 20MB)
                    </p>
                  </div>
                )}
              </div>

              <Button
                onClick={handleGenerate}
                disabled={!selectedFile || isGenerating}
                className="w-full handwritten text-base"
                size="lg"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Generating Magic...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 mr-2" />
                    Generate Emoji
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          <Card className="doodle-shadow">
            <CardHeader>
              <CardTitle className="handwritten flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-doodle-pink" />
                Your Emoji
              </CardTitle>
              <CardDescription>
                Your generated emoji will appear here
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isGenerating ? (
                <div className="flex flex-col items-center justify-center p-12 xl:p-16 space-y-4">
                  <div className="relative">
                    <Loader2 className="w-16 h-16 text-primary animate-spin" />
                    <Sparkles className="w-6 h-6 text-doodle-yellow absolute -top-2 -right-2 animate-pulse" />
                  </div>
                  <p className="text-base text-muted-foreground handwritten">
                    Creating your emoji...
                  </p>
                  <p className="text-sm text-muted-foreground text-center">
                    This may take up to 5 minutes
                  </p>
                </div>
              ) : generatedEmoji ? (
                <div className="space-y-4">
                  <div className="bg-muted/30 rounded-lg p-6 xl:p-8">
                    <img
                      src={generatedEmoji}
                      alt="Generated Emoji"
                      crossOrigin="anonymous"
                      className="max-h-96 mx-auto rounded-lg"
                    />
                  </div>
                  <Button
                    onClick={handleDownload}
                    className="w-full handwritten text-base"
                    size="lg"
                    variant="secondary"
                  >
                    <Download className="w-5 h-5 mr-2" />
                    Download Emoji
                  </Button>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center p-12 xl:p-16 space-y-4 text-center">
                  <div className="relative">
                    <ImageIcon className="w-16 h-16 text-muted-foreground" />
                    <Sparkles className="w-6 h-6 text-doodle-blue absolute -top-1 -right-1" />
                  </div>
                  <p className="text-base text-muted-foreground handwritten">
                    Upload a photo and click generate to create your emoji!
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="mt-8 xl:mt-12">
          <Card className="bg-muted/30">
            <CardHeader>
              <CardTitle className="handwritten text-xl">Tips for Best Results ✨</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm xl:text-base text-muted-foreground">
                <li className="flex items-start gap-2">
                  <span className="text-doodle-yellow">⭐</span>
                  <span>Use clear, well-lit photos with visible faces</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-doodle-pink">💖</span>
                  <span>Photos with expressive faces work best</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-doodle-blue">🎨</span>
                  <span>Both people and pets are supported</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-doodle-yellow">⚡</span>
                  <span>Generation may take a few minutes - please be patient!</span>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
