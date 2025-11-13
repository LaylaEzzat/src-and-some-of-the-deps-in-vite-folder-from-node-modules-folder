import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { useLocation } from 'wouter';
import { BottomNav } from '@/components/BottomNav';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Heart, RotateCcw, Loader2, Sparkles } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function LikedYou() {
  const { firebaseUser } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'likes' | 'second-look'>('likes');

  // Fetch people who liked the user
  const { data: whoLikedMe, isLoading: likesLoading } = useQuery({
    queryKey: ['who-liked-me', firebaseUser?.uid],
    queryFn: async () => {
      const response = await fetch(`/api/swipes/who-liked/${firebaseUser?.uid}`);
      if (!response.ok) throw new Error('Failed to fetch likes');
      return response.json();
    },
    enabled: !!firebaseUser?.uid,
  });

  // Fetch people user passed on
  const { data: passedUsers, isLoading: passedLoading } = useQuery({
    queryKey: ['passed-users', firebaseUser?.uid],
    queryFn: async () => {
      const response = await fetch(`/api/swipes/passed/${firebaseUser?.uid}`);
      if (!response.ok) throw new Error('Failed to fetch passed users');
      return response.json();
    },
    enabled: !!firebaseUser?.uid,
  });

  // Like back mutation
  const likeBackMutation = useMutation({
    mutationFn: async (targetUserId: string) => {
      const response = await fetch('/api/swipes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: firebaseUser?.uid,
          swipedUserId: targetUserId,
          action: 'like',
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
          title: 'Liked!',
          description: 'They will be notified!',
        });
      }
      queryClient.invalidateQueries({ queryKey: ['who-liked-me'] });
    },
  });

  // Take back mutation
  const takeBackMutation = useMutation({
    mutationFn: async (targetUserId: string) => {
      const response = await fetch('/api/swipes/takeback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: firebaseUser?.uid,
          swipedUserId: targetUserId,
        }),
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: 'Second Look Sent! 💕',
        description: 'They will appear in your Discover again.',
      });
      queryClient.invalidateQueries({ queryKey: ['passed-users'] });
    },
  });

  const handleLikeBack = (userId: string) => {
    likeBackMutation.mutate(userId);
  };

  const handleTakeBack = (userId: string) => {
    takeBackMutation.mutate(userId);
  };

  if (likesLoading || passedLoading) {
    return (
      <div className="min-h-screen w-full bg-gradient-to-br from-background via-card to-accent/5 flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-background via-card to-accent/5 pb-24">
      <div className="max-w-2xl mx-auto p-4 pt-8">
        {/* Header */}
        <div className="text-center space-y-2 mb-6">
          <Heart className="w-12 h-12 mx-auto text-primary" fill="currentColor" />
          <h1 className="text-3xl font-bold" style={{ fontFamily: 'Poppins, sans-serif' }}>
            Liked You
          </h1>
          <p className="text-muted-foreground">
            People who are interested in you
          </p>
        </div>

        {/* Custom Tabs */}
        <div className="mb-6">
          <div className="flex gap-2 p-1 bg-muted rounded-lg">
            <button
              onClick={() => setActiveTab('likes')}
              className={`flex-1 py-3 px-4 rounded-md font-medium text-sm transition-all ${
                activeTab === 'likes'
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Likes
              {whoLikedMe?.length > 0 && (
                <span className="ml-2 bg-primary text-primary-foreground text-xs rounded-full px-2 py-0.5">
                  {whoLikedMe.length}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('second-look')}
              className={`flex-1 py-3 px-4 rounded-md font-medium text-sm transition-all ${
                activeTab === 'second-look'
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Second Look
              {passedUsers?.length > 0 && (
                <span className="ml-2 bg-muted-foreground text-muted text-xs rounded-full px-2 py-0.5">
                  {passedUsers.length}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* LIKES TAB */}
        {activeTab === 'likes' && (
          <div className="space-y-4">
            {whoLikedMe && whoLikedMe.length > 0 ? (
              <div className="grid grid-cols-2 gap-4">
                {whoLikedMe.map((user: any) => (
                  <Card key={user.id} className="overflow-hidden hover:shadow-lg transition-all">
                    <div className="relative h-48 bg-gradient-to-br from-primary/20 to-secondary/20">
                      {user.primaryPhoto ? (
                        <img 
                          src={user.primaryPhoto}
                          alt={user.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Heart className="w-16 h-16 text-primary/30" />
                        </div>
                      )}
                      
                      {user.matchScore && (
                        <div className="absolute top-2 right-2 bg-primary text-primary-foreground text-xs px-2 py-1 rounded-full">
                          {user.matchScore}% Match
                        </div>
                      )}
                    </div>

                    <CardContent className="p-4 space-y-3">
                      <div>
                        <h3 className="font-bold text-lg">
                          {user.name}{user.age && `, ${user.age}`}
                        </h3>
                        {user.location && (
                          <p className="text-xs text-muted-foreground">
                            📍 {user.location.city}
                          </p>
                        )}
                      </div>

                      <Button
                        onClick={() => handleLikeBack(user.id)}
                        disabled={likeBackMutation.isPending}
                        className="w-full"
                      >
                        {likeBackMutation.isPending ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <>
                            <Heart className="w-4 h-4 mr-2" fill="currentColor" />
                            Like Back
                          </>
                        )}
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 space-y-4">
                <Heart className="w-16 h-16 mx-auto text-muted-foreground/50" />
                <div>
                  <h3 className="text-xl font-semibold">No Likes Yet</h3>
                  <p className="text-muted-foreground mt-2">
                    Keep swiping! People will show up here when they like you.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* SECOND LOOK TAB */}
        {activeTab === 'second-look' && (
          <div className="space-y-4">
            {passedUsers && passedUsers.length > 0 ? (
              <div className="space-y-3">
                <div className="bg-primary/10 border border-primary/20 rounded-lg p-4 mb-4">
                  <div className="flex items-start gap-3">
                    <RotateCcw className="w-5 h-5 text-primary mt-0.5" />
                    <div>
                      <h3 className="font-semibold text-sm">Second Chances</h3>
                      <p className="text-xs text-muted-foreground mt-1">
                        Give these profiles another look. Send a "take back" to match with them.
                      </p>
                    </div>
                  </div>
                </div>

                {passedUsers.map((user: any) => (
                  <Card key={user.id} className="hover:shadow-lg transition-all">
                    <CardContent className="p-4">
                      <div className="flex gap-4">
                        <div className="w-20 h-20 rounded-lg overflow-hidden bg-gradient-to-br from-primary/20 to-secondary/20 shrink-0">
                          {user.primaryPhoto ? (
                            <img 
                              src={user.primaryPhoto}
                              alt={user.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Heart className="w-10 h-10 text-primary/30" />
                            </div>
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold text-lg">
                            {user.name}{user.age && `, ${user.age}`}
                          </h3>
                          {user.location && (
                            <p className="text-sm text-muted-foreground">
                              📍 {user.location.city}
                            </p>
                          )}
                          {user.bio && (
                            <p className="text-xs text-muted-foreground mt-2 line-clamp-2">
                              {user.bio}
                            </p>
                          )}
                        </div>

                        <Button
                          onClick={() => handleTakeBack(user.id)}
                          disabled={takeBackMutation.isPending}
                          variant="outline"
                          size="sm"
                          className="shrink-0"
                        >
                          {takeBackMutation.isPending ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <RotateCcw className="w-4 h-4" />
                          )}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 space-y-4">
                <Sparkles className="w-16 h-16 mx-auto text-muted-foreground/50" />
                <div>
                  <h3 className="text-xl font-semibold">No Second Looks</h3>
                  <p className="text-muted-foreground mt-2">
                    Profiles you pass on will appear here if you want to reconsider.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <BottomNav likedCount={whoLikedMe?.length || 0} />
    </div>
  );
}
