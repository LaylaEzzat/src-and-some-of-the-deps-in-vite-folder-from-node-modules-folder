import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { BottomNav } from '@/components/BottomNav';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function Settings() {
  const { firebaseUser } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch profile for preferences
  const { data: profile, isLoading } = useQuery({
    queryKey: ['profile', firebaseUser?.uid],
    queryFn: async () => {
      const response = await fetch(`/api/profiles/${firebaseUser?.uid}`);
      if (!response.ok) throw new Error('Failed to fetch profile');
      return response.json();
    },
    enabled: !!firebaseUser?.uid,
  });

  const [settings, setSettings] = useState({
    // Match Filters
    minAge: 18,
    maxAge: 45,
    maxDistance: 50,
    showOnlyVerified: false,
    
    // Notifications
    newMatchNotifications: true,
    messageNotifications: true,
    likeNotifications: true,
    emailNotifications: false,
    
    // Privacy
    showOnline: true,
    showAge: true,
    showDistance: true,
    incognitoMode: false,
  });

  useState(() => {
    if (profile?.matchPreferences) {
      setSettings(prev => ({
        ...prev,
        minAge: profile.matchPreferences.ageRange?.min || 18,
        maxAge: profile.matchPreferences.ageRange?.max || 45,
        maxDistance: profile.matchPreferences.distance || 50,
      }));
    }
  });

  const updateMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch(`/api/profiles/${profile.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          matchPreferences: {
            ...profile.matchPreferences,
            ageRange: { min: data.minAge, max: data.maxAge },
            distance: data.maxDistance,
          },
        }),
      });
      if (!response.ok) throw new Error('Failed to update settings');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      toast({
        title: 'Settings Saved!',
        description: 'Your preferences have been updated.',
      });
    },
  });

  const handleSave = () => {
    updateMutation.mutate(settings);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-background via-card to-accent/5 pb-24">
      <div className="max-w-2xl mx-auto p-4">
        {/* Header */}
        <div className="flex items-center gap-4 py-6">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setLocation('/profile')}
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-2xl font-bold">Settings</h1>
        </div>

        <div className="space-y-6">
          {/* Match Filters */}
          <Card>
            <CardContent className="p-6 space-y-6">
              <div>
                <h3 className="font-semibold text-lg mb-4">Match Filters</h3>
                
                <div className="space-y-4">
                  <div>
                    <Label>Age Range</Label>
                    <div className="flex gap-4 items-center mt-2">
                      <Input
                        type="number"
                        value={settings.minAge}
                        onChange={(e) => setSettings({ ...settings, minAge: parseInt(e.target.value) })}
                        min="18"
                        max="100"
                        className="w-24"
                      />
                      <span className="text-muted-foreground">to</span>
                      <Input
                        type="number"
                        value={settings.maxAge}
                        onChange={(e) => setSettings({ ...settings, maxAge: parseInt(e.target.value) })}
                        min="18"
                        max="100"
                        className="w-24"
                      />
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                      Currently: {settings.minAge} - {settings.maxAge} years old
                    </p>
                  </div>

                  <div>
                    <Label>Maximum Distance</Label>
                    <div className="flex gap-4 items-center mt-2">
                      <Input
                        type="number"
                        value={settings.maxDistance}
                        onChange={(e) => setSettings({ ...settings, maxDistance: parseInt(e.target.value) })}
                        min="1"
                        max="500"
                        className="w-32"
                      />
                      <span className="text-muted-foreground">miles</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Verified Profiles Only</Label>
                      <p className="text-xs text-muted-foreground">Only show verified users</p>
                    </div>
                    <Switch
                      checked={settings.showOnlyVerified}
                      onCheckedChange={(checked) => setSettings({ ...settings, showOnlyVerified: checked })}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Notifications */}
          <Card>
            <CardContent className="p-6 space-y-4">
              <h3 className="font-semibold text-lg mb-4">Notifications</h3>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>New Matches</Label>
                    <p className="text-xs text-muted-foreground">Get notified of new matches</p>
                  </div>
                  <Switch
                    checked={settings.newMatchNotifications}
                    onCheckedChange={(checked) => setSettings({ ...settings, newMatchNotifications: checked })}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>Messages</Label>
                    <p className="text-xs text-muted-foreground">Get notified of new messages</p>
                  </div>
                  <Switch
                    checked={settings.messageNotifications}
                    onCheckedChange={(checked) => setSettings({ ...settings, messageNotifications: checked })}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>Likes</Label>
                    <p className="text-xs text-muted-foreground">Get notified when someone likes you</p>
                  </div>
                  <Switch
                    checked={settings.likeNotifications}
                    onCheckedChange={(checked) => setSettings({ ...settings, likeNotifications: checked })}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>Email Notifications</Label>
                    <p className="text-xs text-muted-foreground">Receive emails about matches</p>
                  </div>
                  <Switch
                    checked={settings.emailNotifications}
                    onCheckedChange={(checked) => setSettings({ ...settings, emailNotifications: checked })}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Privacy */}
          <Card>
            <CardContent className="p-6 space-y-4">
              <h3 className="font-semibold text-lg mb-4">Privacy</h3>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Show Online Status</Label>
                    <p className="text-xs text-muted-foreground">Let others see when you're online</p>
                  </div>
                  <Switch
                    checked={settings.showOnline}
                    onCheckedChange={(checked) => setSettings({ ...settings, showOnline: checked })}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>Show Age</Label>
                    <p className="text-xs text-muted-foreground">Display your age on your profile</p>
                  </div>
                  <Switch
                    checked={settings.showAge}
                    onCheckedChange={(checked) => setSettings({ ...settings, showAge: checked })}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>Show Distance</Label>
                    <p className="text-xs text-muted-foreground">Show how far away you are</p>
                  </div>
                  <Switch
                    checked={settings.showDistance}
                    onCheckedChange={(checked) => setSettings({ ...settings, showDistance: checked })}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>Incognito Mode</Label>
                    <p className="text-xs text-muted-foreground">Browse without being seen</p>
                  </div>
                  <Switch
                    checked={settings.incognitoMode}
                    onCheckedChange={(checked) => setSettings({ ...settings, incognitoMode: checked })}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Save Button */}
          <Button
            onClick={handleSave}
            disabled={updateMutation.isPending}
            className="w-full py-6 text-lg"
          >
            {updateMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              'Save Settings'
            )}
          </Button>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
