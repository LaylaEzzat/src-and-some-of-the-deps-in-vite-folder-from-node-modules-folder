import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { useLocation } from 'wouter';
import { BottomNav } from '@/components/BottomNav';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MessageSquare, Heart, Loader2 } from 'lucide-react';

export default function Chat() {
  const [, setLocation] = useLocation();
  const { firebaseUser } = useAuth();

  // Fetch mutual matches
  const { data: mutualMatches, isLoading } = useQuery({
    queryKey: ['mutual-matches', firebaseUser?.uid],
    queryFn: async () => {
      const response = await fetch(`/api/mutual-matches/${firebaseUser?.uid}`);
      if (!response.ok) throw new Error('Failed to fetch matches');
      return response.json();
    },
    enabled: !!firebaseUser?.uid,
  });

  // Fetch chats
  const { data: chats } = useQuery({
    queryKey: ['chats', firebaseUser?.uid],
    queryFn: async () => {
      const response = await fetch(`/api/chats/user/${firebaseUser?.uid}`);
      if (!response.ok) throw new Error('Failed to fetch chats');
      return response.json();
    },
    enabled: !!firebaseUser?.uid,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen w-full bg-gradient-to-br from-background via-card to-accent/5 flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <BottomNav />
      </div>
    );
  }

  const activeChats = mutualMatches || [];

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-background via-card to-accent/5 p-4 pb-24">
      <div className="max-w-2xl mx-auto space-y-6 pt-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <MessageSquare className="w-12 h-12 mx-auto text-primary" />
          <h1 className="text-3xl font-bold" style={{ fontFamily: 'Poppins, sans-serif' }}>
            Your Matches
          </h1>
          <p className="text-muted-foreground">
            {activeChats.length} {activeChats.length === 1 ? 'conversation' : 'conversations'}
          </p>
        </div>

        {/* Chat List */}
        {activeChats.length > 0 ? (
          <div className="space-y-3">
            {activeChats.map((match: any) => {
              const otherUser = match.user1Id === firebaseUser?.uid ? match.user2 : match.user1;
              const chatData = chats?.find((c: any) => 
                (c.user1Id === match.user1Id && c.user2Id === match.user2Id) ||
                (c.user1Id === match.user2Id && c.user2Id === match.user1Id)
              );

              return (
                <Card 
                  key={match.id} 
                  className="hover:shadow-lg transition-all cursor-pointer active:scale-[0.98]"
                  onClick={() => setLocation(`/conversation/${match.id}`)}
                >
                  <CardContent className="p-4">
                    <div className="flex gap-4 items-center">
                      {/* Avatar - NO HEART BUBBLE */}
                      <div className="w-16 h-16 rounded-full overflow-hidden bg-gradient-to-br from-primary/20 to-secondary/20 shrink-0">
                        {otherUser?.primaryPhoto ? (
                          <img 
                            src={otherUser.primaryPhoto} 
                            alt={otherUser.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Heart className="w-8 h-8 text-primary/50" />
                          </div>
                        )}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <h3 className="font-bold text-lg">
                            {otherUser?.name || 'Someone Special'}
                            {otherUser?.age && `, ${otherUser.age}`}
                          </h3>
                          {chatData?.lastMessageAt && (
                            <span className="text-xs text-muted-foreground">
                              {new Date(chatData.lastMessageAt).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                        
                        {chatData?.lastMessage ? (
                          <p className="text-sm text-muted-foreground truncate">
                            {chatData.lastMessage}
                          </p>
                        ) : (
                          <p className="text-sm text-primary italic">
                            You matched! Say hello 👋
                          </p>
                        )}

                        {otherUser?.location && (
                          <p className="text-xs text-muted-foreground mt-1">
                            📍 {otherUser.location.city}
                          </p>
                        )}
                      </div>

                      {/* Unread badge */}
                      {chatData?.unreadCount > 0 && (
                        <Badge variant="destructive" className="shrink-0 h-6">
                          {chatData.unreadCount}
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12 space-y-4">
            <MessageSquare className="w-16 h-16 mx-auto text-muted-foreground/50" />
            <div>
              <h3 className="text-xl font-semibold">No Matches Yet</h3>
              <p className="text-muted-foreground mt-2">
                Start liking profiles in Discover to match and chat!
              </p>
            </div>
          </div>
        )}
      </div>

      <BottomNav chatCount={activeChats.length} />
    </div>
  );
}
