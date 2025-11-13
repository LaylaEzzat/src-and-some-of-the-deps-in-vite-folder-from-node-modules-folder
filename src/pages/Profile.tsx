import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { useLocation } from 'wouter';
import { BottomNav } from '@/components/BottomNav';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Settings, 
  Edit, 
  Crown, 
  HelpCircle, 
  FileText, 
  ChevronRight,
  Heart,
  TrendingUp,
  MessageSquare,
  Loader2
} from 'lucide-react';
import { auth } from '@/lib/firebase';
import { signOut } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';

export default function Profile() {
  const { firebaseUser } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<'matches' | 'avg-match' | 'chats'>('matches');

  // Fetch user profile
  const { data: profile, isLoading } = useQuery({
    queryKey: ['profile', firebaseUser?.uid],
    queryFn: async () => {
      const response = await fetch(`/api/profiles/${firebaseUser?.uid}`);
      if (!response.ok) throw new Error('Failed to fetch profile');
      return response.json();
    },
    enabled: !!firebaseUser?.uid,
  });

  // Fetch stats
  const { data: stats } = useQuery({
    queryKey: ['profile-stats', firebaseUser?.uid],
    queryFn: async () => {
      const response = await fetch(`/api/stats/${firebaseUser?.uid}`);
      if (!response.ok) throw new Error('Failed to fetch stats');
      return response.json();
    },
    enabled: !!firebaseUser?.uid,
  });

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      toast({
        title: 'Signed out successfully',
        description: 'See you soon!',
      });
      setLocation('/login');
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to sign out',
        variant: 'destructive',
      });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen w-full bg-gradient-to-br from-background via-card to-accent/5 flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-background via-card to-accent/5 pb-24">
      <div className="max-w-2xl mx-auto">
        {/* Profile Header */}
        <div className="relative bg-gradient-to-br from-primary via-secondary to-accent p-8 text-white">
          <div className="flex items-center gap-4">
            <div className="w-24 h-24 rounded-full overflow-hidden bg-white/20 border-4 border-white/30">
              {profile?.primaryPhoto ? (
                <img 
                  src={profile.primaryPhoto}
                  alt={profile.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-4xl">
                  💕
                </div>
              )}
            </div>
            
            <div className="flex-1">
              <h1 className="text-2xl font-bold">
                {profile?.name || firebaseUser?.displayName || 'User'}
              </h1>
              <p className="text-white/80 text-sm mt-1">
                {profile?.age && `${profile.age} • `}
                {profile?.location?.city || 'Location not set'}
              </p>
            </div>
          </div>
        </div>

        {/* Custom Tabs */}
        <div className="p-4">
          <div className="flex gap-2 p-1 bg-muted rounded-lg mb-6">
            <button
              onClick={() => setActiveTab('matches')}
              className={`flex-1 py-2 px-4 rounded-md font-medium text-sm transition-all ${
                activeTab === 'matches'
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Matches
            </button>
            <button
              onClick={() => setActiveTab('avg-match')}
              className={`flex-1 py-2 px-4 rounded-md font-medium text-sm transition-all ${
                activeTab === 'avg-match'
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Avg Match
            </button>
            <button
              onClick={() => setActiveTab('chats')}
              className={`flex-1 py-2 px-4 rounded-md font-medium text-sm transition-all ${
                activeTab === 'chats'
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Chats
            </button>
          </div>

          {/* MATCHES TAB */}
          {activeTab === 'matches' && (
            <div className="space-y-4">
              {/* Stats Cards */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <Card>
                  <CardContent className="p-4 text-center">
                    <Heart className="w-8 h-8 mx-auto text-primary mb-2" fill="currentColor" />
                    <div className="text-2xl font-bold">{stats?.totalMatches || 0}</div>
                    <div className="text-xs text-muted-foreground">Total Matches</div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4 text-center">
                    <TrendingUp className="w-8 h-8 mx-auto text-primary mb-2" />
                    <div className="text-2xl font-bold">{stats?.thisWeek || 0}</div>
                    <div className="text-xs text-muted-foreground">This Week</div>
                  </CardContent>
                </Card>
              </div>

              {/* Account Section */}
              <div className="space-y-2">
                <h3 className="font-semibold text-sm text-muted-foreground uppercase mb-3">
                  Account
                </h3>

                <Card className="cursor-pointer hover:shadow-md transition-all" onClick={() => setLocation('/profile/edit')}>
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <Edit className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <div className="font-semibold">Edit Profile</div>
                        <div className="text-xs text-muted-foreground">Photos, bio, preferences</div>
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-muted-foreground" />
                  </CardContent>
                </Card>

                <Card className="cursor-pointer hover:shadow-md transition-all">
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <Settings className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <div className="font-semibold">Settings</div>
                        <div className="text-xs text-muted-foreground">Privacy, notifications, filters</div>
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-muted-foreground" />
                  </CardContent>
                </Card>
              </div>

              {/* Premium Section */}
              <div className="space-y-2">
                <h3 className="font-semibold text-sm text-muted-foreground uppercase mb-3">
                  Premium
                </h3>

                <Card className="border-2 border-primary cursor-pointer hover:shadow-lg transition-all">
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                        <Crown className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <div className="font-semibold text-primary">Upgrade to Premium</div>
                        <div className="text-xs text-muted-foreground">Unlock unlimited features</div>
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-primary" />
                  </CardContent>
                </Card>
              </div>

              {/* Support Section */}
              <div className="space-y-2">
                <h3 className="font-semibold text-sm text-muted-foreground uppercase mb-3">
                  Support
                </h3>

                <Card className="cursor-pointer hover:shadow-md transition-all">
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <HelpCircle className="w-5 h-5 text-muted-foreground" />
                      <div className="font-semibold">Help Center</div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-muted-foreground" />
                  </CardContent>
                </Card>

                <Card className="cursor-pointer hover:shadow-md transition-all">
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <FileText className="w-5 h-5 text-muted-foreground" />
                      <div className="font-semibold">Terms & Privacy</div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-muted-foreground" />
                  </CardContent>
                </Card>
              </div>

              {/* Sign Out */}
              <Button
                onClick={handleSignOut}
                variant="outline"
                className="w-full mt-6"
              >
                Sign Out
              </Button>
            </div>
          )}

          {/* AVG MATCH TAB */}
          {activeTab === 'avg-match' && (
            <Card>
              <CardContent className="p-6 text-center">
                <div className="text-5xl font-bold text-primary mb-2">
                  {stats?.avgMatchScore || 0}%
                </div>
                <div className="text-muted-foreground">Average Match Score</div>
                <p className="text-sm text-muted-foreground mt-4">
                  This is how compatible you are with your matches on average
                </p>
              </CardContent>
            </Card>
          )}

          {/* CHATS TAB */}
          {activeTab === 'chats' && (
            <Card>
              <CardContent className="p-6 text-center">
                <MessageSquare className="w-12 h-12 mx-auto text-primary mb-4" />
                <div className="text-3xl font-bold mb-2">{stats?.totalChats || 0}</div>
                <div className="text-muted-foreground">Active Conversations</div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
