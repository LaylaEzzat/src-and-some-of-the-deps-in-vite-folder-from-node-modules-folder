import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Heart, X, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

export interface CaseFileData {
  id: string;
  name: string;
  age: number;
  photoUrl: string;
  bio: string;
  compatibilityScore: number;
  matchmakerAnalysis: string;
  zodiacSign?: string;
  traits: string[];
}

interface CaseFileCardProps {
  caseFile: CaseFileData;
  onSwipe?: (direction: 'left' | 'right') => void;
  onViewDetails?: () => void;
}

export function CaseFileCard({ caseFile, onSwipe, onViewDetails }: CaseFileCardProps) {
  return (
    <Card 
      className="w-full max-w-md mx-auto shadow-xl border-4 border-amber-200/50 bg-gradient-to-br from-amber-50 to-yellow-50/30 dark:from-amber-950/20 dark:to-yellow-950/10 relative overflow-hidden"
      style={{
        backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'100\' height=\'100\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noise\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'4\' /%3E%3C/filter%3E%3Crect width=\'100\' height=\'100\' filter=\'url(%23noise)\' opacity=\'0.05\' /%3E%3C/svg%3E")',
        backgroundBlend: 'multiply',
      }}
      data-testid={`case-file-${caseFile.id}`}
    >
      <CardContent className="p-6 space-y-4">
        {/* Compatibility Badge */}
        <div className="absolute top-4 right-4 z-10">
          <Badge 
            variant="default" 
            className="text-lg px-4 py-2 bg-primary shadow-lg font-bold"
            data-testid="compatibility-score"
          >
            {caseFile.compatibilityScore}% Match
          </Badge>
        </div>

        {/* Photo */}
        <div 
          className="relative w-full aspect-square rounded-lg overflow-hidden shadow-2xl border-4 border-white dark:border-gray-800 cursor-pointer hover-elevate active-elevate-2"
          onClick={onViewDetails}
          data-testid="button-view-details"
        >
          <img 
            src={caseFile.photoUrl} 
            alt={caseFile.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
            <h3 
              className="text-white text-3xl font-bold drop-shadow-lg"
              style={{ fontFamily: 'Courier Prime, monospace' }}
              data-testid="text-name"
            >
              {caseFile.name}, {caseFile.age}
            </h3>
            {caseFile.zodiacSign && (
              <p className="text-white/90 text-sm font-medium mt-1">
                {caseFile.zodiacSign}
              </p>
            )}
          </div>
        </div>

        {/* Bio */}
        <div className="space-y-2">
          <p className="text-sm text-foreground/80 leading-relaxed" data-testid="text-bio">
            "{caseFile.bio}"
          </p>
        </div>

        {/* Traits */}
        <div className="flex flex-wrap gap-2">
          {caseFile.traits.slice(0, 4).map((trait, index) => (
            <Badge key={index} variant="secondary" className="text-xs">
              {trait}
            </Badge>
          ))}
        </div>

        {/* Matchmaker Analysis */}
        <Card className="bg-accent/30 border-accent">
          <CardContent className="p-3">
            <p className="text-xs italic text-foreground/70 leading-relaxed">
              <MessageCircle className="w-3 h-3 inline mr-1" />
              {caseFile.matchmakerAnalysis}
            </p>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex gap-4 pt-2">
          <Button
            variant="outline"
            size="lg"
            className="flex-1 border-2 border-destructive text-destructive hover:bg-destructive/10"
            onClick={() => onSwipe?.('left')}
            data-testid="button-pass"
          >
            <X className="w-6 h-6 mr-2" />
            Pass
          </Button>
          <Button
            size="lg"
            className="flex-1 bg-primary"
            onClick={() => onSwipe?.('right')}
            data-testid="button-like"
          >
            <Heart className="w-6 h-6 mr-2" fill="currentColor" />
            Like
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
