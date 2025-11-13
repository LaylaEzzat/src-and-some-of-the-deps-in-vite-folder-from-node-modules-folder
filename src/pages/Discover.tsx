import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { BottomNav } from '@/components/BottomNav';
import { Heart, X, Loader2, Sparkles, MapPin, Calendar } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { useLocation } from 'wouter';

export default function DiscoverIntegrated() {
  const { firebaseUser, appUser } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [currentIndex, setCurrentIndex] = useState(0);

  // Fetch matches for user
  const { data: matches, isLoading } = useQuery({
    queryKey: ['matches', firebaseUser?.uid],
    queryFn: async () => {
      const response = await fetch(`/api/matches/user/${firebaseUser?.uid}`);
      if (!response.ok) throw new Error('Failed to fetch matches');
      return response.json();
    },
    enabled: !!firebaseUser?.uid,
  });

  // Swipe mutation
  const swipeMutation = useMutation({
    mutationFn: async ({ action }: { action: 'like' | 'pass' }) => {
      const response = await fetch('/api/swipes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: firebaseUser?.uid,
          swipedUserId: currentMatch.matchedUserId,
          action,
        }),
      });
      return response.json();
    },
    onSuccess: (data) => {
      if (data.mutual) {
        toast({
          title: "It's a Match! 💕",
          description: "You both liked each other! Start chatting now.",
        });
        setTimeout(() => setLocation('/chat'), 1500);
      } else {
        toast({
          title: action === 'like' ? 'Liked!' : 'Passed',
          description: action === 'like' ? 'They will be notified!' : 'Moving on...',
        });
      }
      setCurrentIndex(currentIndex + 1);
    },
  });

  const handleSwipe = (action: 'like' | 'pass') => {
    if (!currentMatch || !firebaseUser) return;
    swipeMutation.mutate({ action });
  };

  const currentMatch = matches?.[currentIndex];
  const hasMoreMatches = matches && currentIndex < matches.length;

  if (isLoading) {
    return (
      <div className="min-h-screen w-full bg-gradient-to-br from-background via-card to-accent/5 flex items-center justify-center p-4">
        <div className="text-center space-y-4">
          <Loader2 className="w-12 h-12 mx-auto text-primary animate-spin" />
          <p className="text-muted-foreground">Finding your perfect matches...</p>
        </div>
        <BottomNav />
      </div>
    );
  }

  if (!hasMoreMatches || !currentMatch) {
    return (
      <div className="min-h-screen w-full bg-gradient-to-br from-background via-card to-accent/5 flex items-center justify-center p-4">
        <Card className="max-w-md w-full p-8 text-center space-y-6">
          <div className="space-y-2">
            <Sparkles className="w-16 h-16 mx-auto text-primary" />
            <h2 className="text-2xl font-bold">You've Seen Everyone!</h2>
            <p className="text-muted-foreground">
              Check back later for new matches, or adjust your preferences.
            </p>
          </div>
          <Button 
            onClick={() => setLocation('/profile')}
            className="w-full"
          >
            Update Preferences
          </Button>
        </Card>
        <BottomNav />
      </div>
    );
  }

  const calculateAge = (birthDate?: string) => {
    if (!birthDate) return null;
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-background via-card to-accent/5 flex flex-col p-4 pb-24">
      <div className="flex-1 flex items-center justify-center py-8">
        <div className="w-full max-w-sm space-y-6">
          {/* Match Card */}
          <Card className="overflow-hidden shadow-2xl animate-in fade-in slide-in-from-bottom duration-500">
            {/* Profile Image */}
            <div className="relative h-96 bg-gradient-to-br from-primary/20 to-secondary/20">
              {currentMatch.primaryPhoto ? (
                <img 
                  src={currentMatch.primaryPhoto}
                  alt={currentMatch.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Heart className="w-24 h-24 text-primary/30" />
                </div>
              )}
              
              {/* Match Score Badge */}
              <div className="absolute top-4 right-4">
                <Badge className="bg-primary text-primary-foreground text-lg px-3 py-1">
                  {currentMatch.overallScore}% Match
                </Badge>
              </div>
            </div>

            {/* Profile Info */}
            <CardContent className="p-6 space-y-4">
              <div>
                <h2 className="text-3xl font-bold">
                  {currentMatch.name}
                  {currentMatch.age && `, ${currentMatch.age}`}
                </h2>
                <div className="flex items-center gap-2 text-muted-foreground mt-2">
                  {currentMatch.location && (
                    <div className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      <span className="text-sm">{currentMatch.location.city}</span>
                    </div>
                  )}
                </div>
              </div>

              {currentMatch.bio && (
                <p className="text-sm leading-relaxed">
                  {currentMatch.bio}
                </p>
              )}

              {/* Compatibility Scores */}
              <div className="grid grid-cols-2 gap-3">
                <div className="text-center p-3 bg-muted rounded-lg">
                  <div className="text-2xl font-bold text-primary">
                    {currentMatch.personalityScore}%
                  </div>
                  <div className="text-xs text-muted-foreground">Personality</div>
                </div>
                <div className="text-center p-3 bg-muted rounded-lg">
                  <div className="text-2xl font-bold text-primary">
                    {currentMatch.valuesScore}%
                  </div>
                  <div className="text-xs text-muted-foreground">Values</div>
                </div>
              </div>

              {currentMatch.analysis && (
                <div className="p-4 bg-primary/5 rounded-lg border border-primary/20">
                  <p className="text-sm italic leading-relaxed">
                    "{currentMatch.analysis}"
                  </p>
                  <p className="text-xs text-muted-foreground mt-2">
                    — Your matchmaker's insight
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex gap-4 justify-center">
            <Button
              size="lg"
              variant="outline"
              onClick={() => handleSwipe('pass')}
              disabled={swipeMutation.isPending}
              className="w-16 h-16 rounded-full border-2"
            >
              <X className="w-8 h-8 text-muted-foreground" />
            </Button>
            
            <Button
              size="lg"
              onClick={() => handleSwipe('like')}
              disabled={swipeMutation.isPending}
              className="w-20 h-20 rounded-full shadow-lg"
            >
              {swipeMutation.isPending ? (
                <Loader2 className="w-8 h-8 animate-spin" />
              ) : (
                <Heart className="w-10 h-10" fill="currentColor" />
              )}
            </Button>
          </div>

          {/* Counter */}
          <p className="text-center text-sm text-muted-foreground">
            {currentIndex + 1} of {matches?.length || 0}
          </p>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
