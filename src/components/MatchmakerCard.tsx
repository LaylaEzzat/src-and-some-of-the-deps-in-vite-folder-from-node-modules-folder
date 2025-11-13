import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MATCHMAKERS, MatchmakerId } from '@shared/schema';
import astroAvatar from '@assets/generated_images/Aunty_Astro_Matchmaker_c0e750b3.png';
import hitchAvatar from '@assets/generated_images/Wingman_Hitch_Matchmaker_22c07b19.png';
import hylaAvatar from '@assets/generated_images/Hyla_Hybrid_Matchmaker_5850a1cb.png';

const avatarMap: Record<MatchmakerId, string> = {
  'aunty-astro': astroAvatar,
  'wingman-hitch': hitchAvatar,
  'hyla-hybrid': hylaAvatar,
};

interface MatchmakerCardProps {
  matchmakerId: MatchmakerId;
  selected?: boolean;
  onClick?: () => void;
}

export function MatchmakerCard({ matchmakerId, selected = false, onClick }: MatchmakerCardProps) {
  const matchmaker = MATCHMAKERS[matchmakerId];
  const avatar = avatarMap[matchmakerId];

  return (
    <Card 
      className={`cursor-pointer transition-all hover-elevate active-elevate-2 ${
        selected ? 'ring-4 ring-primary shadow-xl scale-105' : ''
      }`}
      onClick={onClick}
      data-testid={`matchmaker-card-${matchmakerId}`}
    >
      <CardHeader className="text-center pb-4">
        <div className="w-32 h-32 mx-auto mb-4 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 p-1">
          <div className={`w-full h-full rounded-full bg-card p-1 ${selected ? 'ring-2 ring-primary' : ''}`}>
            <img 
              src={avatar} 
              alt={matchmaker.name}
              className="w-full h-full rounded-full object-cover"
            />
          </div>
        </div>
        <CardTitle className="text-2xl font-bold" style={{ fontFamily: 'Poppins, sans-serif' }}>
          {matchmaker.name}
        </CardTitle>
        <CardDescription className="text-base font-medium text-primary">
          {matchmaker.title}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-center text-muted-foreground leading-relaxed">
          {matchmaker.description}
        </p>
        <Badge variant="secondary" className="w-full justify-center py-1">
          {matchmaker.specialty}
        </Badge>
      </CardContent>
    </Card>
  );
}
