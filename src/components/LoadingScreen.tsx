import { Heart } from 'lucide-react';

interface LoadingScreenProps {
  message?: string;
}

export function LoadingScreen({ message = 'Loading...' }: LoadingScreenProps) {
  return (
    <div className="h-screen w-screen flex flex-col items-center justify-center bg-gradient-to-br from-primary/10 via-background to-accent/10">
      <div className="relative">
        <Heart className="w-16 h-16 text-primary animate-pulse" fill="currentColor" />
        <div className="absolute inset-0 animate-ping">
          <Heart className="w-16 h-16 text-primary opacity-20" />
        </div>
      </div>
      <p className="mt-6 text-lg font-medium text-foreground animate-pulse">{message}</p>
    </div>
  );
}
