import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ArrowRight, Send, Phone, AlertCircle } from 'lucide-react';
import { MATCHMAKERS } from '@shared/schema';
import maeAvatar from '@assets/generated_images/Mae_AI_Secretary_Avatar_4eab6daf.png';
import astroAvatar from '@/assets/Aunty_Astra_Avatar.png';
import hitchAvatar from '@/assets/Wingman_Hitch_Avatar.png';
import hylaAvatar from '@/assets/Hyla_Avatar.png';
import { useToast } from '@/hooks/use-toast';

const matchmakerAvatars = {
  astra: astroAvatar,
  hitch: hitchAvatar,
  hyla: hylaAvatar,
};

export default function Onboarding() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const searchParams = new URLSearchParams(window.location.search);
  const mode = searchParams.get('mode') || 'text';
  
  const [step, setStep] = useState<'intro' | 'select-matchmaker'>('intro');
  const [selectedMatchmaker, setSelectedMatchmaker] = useState<'astra' | 'hitch' | 'hyla' | null>(null);
  const [textInput, setTextInput] = useState('');
  const [chatMessages, setChatMessages] = useState<Array<{ role: 'mae' | 'user'; content: string }>>([]);
  const [widgetStatus, setWidgetStatus] = useState<'loading' | 'loaded' | 'error'>('loading');

  useEffect(() => {
    if (mode === 'call') {
      console.log('🎤 Loading ElevenLabs widget...');
      
      // Check if already loaded
      if (document.querySelector('script[src*="elevenlabs"]')) {
        console.log('✅ Script already exists');
        setWidgetStatus('loaded');
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://unpkg.com/@elevenlabs/convai-widget-embed';
      script.async = true;
      script.type = 'text/javascript';
      
      script.onload = () => {
        console.log('✅ ElevenLabs script loaded successfully');
        setWidgetStatus('loaded');
        
        // Wait a bit for widget to initialize
        setTimeout(() => {
          const widget = document.querySelector('elevenlabs-convai');
          if (widget) {
            console.log('✅ Widget element found:', widget);
          } else {
            console.warn('⚠️ Widget element not found after load');
          }
        }, 1000);
      };
      
      script.onerror = (error) => {
        console.error('❌ Failed to load ElevenLabs script:', error);
        setWidgetStatus('error');
        toast({
          title: 'Voice Call Unavailable',
          description: 'Please use text mode instead',
          variant: 'destructive',
        });
      };
      
      document.body.appendChild(script);

      return () => {
        if (document.body.contains(script)) {
          document.body.removeChild(script);
        }
      };
    }
  }, [mode]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!textInput.trim()) return;

    setChatMessages(prev => [...prev, { role: 'user', content: textInput }]);
    setTextInput('');

    setTimeout(() => {
      setChatMessages(prev => [
        ...prev,
        { role: 'mae', content: "That sounds wonderful! Let me help you find the perfect matchmaker for your journey." }
      ]);
    }, 1000);
  };

  const handleContinue = () => {
    if (step === 'intro') {
      setStep('select-matchmaker');
    } else if (selectedMatchmaker) {
      setLocation(`/profiling?matchmaker=${selectedMatchmaker}`);
    }
  };

  // CALL MODE
  if (mode === 'call' && step === 'intro') {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-gradient-to-br from-primary via-secondary to-accent p-6">
        <div className="w-full max-w-md space-y-8 text-center">
          <div className="relative inline-block">
            <div className="w-48 h-48 rounded-full bg-gradient-to-br from-pink-400 to-rose-400 p-1 mx-auto">
              <div className="w-full h-full rounded-full bg-white p-2">
                <img 
                  src={maeAvatar} 
                  alt="Mae - Cupid Inc. Secretary"
                  className="w-full h-full rounded-full object-cover"
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <h1 className="text-4xl font-bold text-white" style={{ fontFamily: 'Poppins, sans-serif' }}>
              Mae
            </h1>
            <p className="text-xl text-white/90 font-medium">
              Cupid Inc. Secretary
            </p>
            {widgetStatus === 'loading' && (
              <p className="text-white/80 text-sm animate-pulse">
                Loading voice chat...
              </p>
            )}
            {widgetStatus === 'loaded' && (
              <p className="text-white/80 text-sm">
                👇 Click the microphone button below to start talking!
              </p>
            )}
            {widgetStatus === 'error' && (
              <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-3 text-white text-sm">
                <AlertCircle className="w-5 h-5 mx-auto mb-2" />
                Voice call unavailable. Please use text mode.
              </div>
            )}
          </div>

          {/* ElevenLabs Widget */}
          <div className="mt-8 min-h-[100px] flex items-center justify-center">
            <elevenlabs-convai 
              agent-id="agent_8501k9r7agt2fsgr12sxvckegn4p"
            ></elevenlabs-convai>
          </div>

          {/* Debug Info */}
          {widgetStatus === 'loaded' && (
            <div className="text-white/60 text-xs">
              <p>Widget Status: ✅ Ready</p>
              <p className="mt-1">Agent ID: agent_8501...kegn4p</p>
            </div>
          )}

          <div className="flex flex-col gap-3 mt-8">
            <Button
              onClick={handleContinue}
              className="px-8 py-4 bg-white text-primary hover:bg-white/90 rounded-full text-lg font-semibold"
            >
              Continue to Matchmakers
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>

            <Button
              onClick={() => setLocation('/onboarding?mode=text')}
              variant="outline"
              className="px-8 py-3 bg-white/10 hover:bg-white/20 text-white border-white/30 rounded-full"
            >
              Switch to Text Chat
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // TEXT MODE
  if (mode === 'text' && step === 'intro') {
    return (
      <div className="h-screen flex flex-col bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5">
        {/* Header */}
        <div className="bg-gradient-to-r from-primary to-secondary text-white p-4 flex items-center gap-3 shadow-lg">
          <img 
            src={maeAvatar} 
            alt="Mae"
            className="w-10 h-10 rounded-full object-cover border-2 border-white/30"
          />
          <div className="flex-1">
            <h2 className="font-semibold">Mae - Cupid Inc.</h2>
            <p className="text-xs opacity-80">Your matchmaking secretary</p>
          </div>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setLocation('/onboarding?mode=call')}
            className="text-white hover:bg-white/20 rounded-full"
          >
            <Phone className="w-5 h-5" />
          </Button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {chatMessages.length === 0 && (
            <div className="flex justify-start">
              <div className="max-w-[75%] rounded-2xl px-4 py-3 bg-card border border-primary/20 text-card-foreground shadow-sm">
                <p className="text-sm leading-relaxed">
                  Hello darling! Welcome to Cupid Inc. I'm Mae, your personal matchmaking secretary. Ready to find your perfect match?
                </p>
                <p className="text-xs opacity-60 mt-1 text-right">
                  {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          )}
          
          {chatMessages.map((msg, index) => (
            <div
              key={index}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[75%] rounded-2xl px-4 py-3 ${
                  msg.role === 'user'
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-card border border-primary/20 text-card-foreground shadow-sm'
                }`}
              >
                <p className="text-sm leading-relaxed">{msg.content}</p>
                <p className="text-xs opacity-60 mt-1 text-right">
                  {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Continue Button */}
        {chatMessages.length > 1 && (
          <div className="p-4">
            <Button
              onClick={handleContinue}
              className="w-full bg-primary hover:bg-primary/90 text-white py-6 rounded-full text-lg"
            >
              Meet the Matchmakers
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </div>
        )}

        {/* Input */}
        <form onSubmit={handleSendMessage} className="bg-background/80 backdrop-blur-sm p-3 flex gap-2 border-t border-primary/20">
          <Input
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 bg-card border-primary/30 rounded-full px-4"
          />
          <Button 
            type="submit" 
            size="icon"
            className="bg-primary hover:bg-primary/90 rounded-full h-12 w-12"
            disabled={!textInput.trim()}
          >
            <Send className="w-5 h-5" />
          </Button>
        </form>
      </div>
    );
  }

  // MATCHMAKER SELECTION
  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-background via-card to-accent/5 p-4 pb-24">
      <div className="max-w-2xl mx-auto space-y-6 pt-8">
        <Card>
          <CardContent className="p-6 text-center">
            <h2 className="text-2xl font-bold mb-2">Choose Your Matchmaker</h2>
            <p className="text-muted-foreground">
              Each matchmaker has their own unique approach!
            </p>
          </CardContent>
        </Card>

        <div className="space-y-4">
          {Object.entries(matchmakerAvatars).map(([id, avatar]) => {
            const matchmaker = MATCHMAKERS[id as keyof typeof MATCHMAKERS];
            return (
              <Card 
                key={id}
                className={`cursor-pointer transition-all hover:shadow-lg ${
                  selectedMatchmaker === id ? 'ring-2 ring-primary' : ''
                }`}
                onClick={() => setSelectedMatchmaker(id as 'astra' | 'hitch' | 'hyla')}
              >
                <CardContent className="p-6">
                  <div className="flex gap-4">
                    <img 
                      src={avatar} 
                      alt={matchmaker.name}
                      className="w-20 h-20 rounded-full object-cover"
                    />
                    <div className="flex-1">
                      <h3 className="text-xl font-bold">{matchmaker.name}</h3>
                      <p className="text-sm text-primary font-medium">{matchmaker.title}</p>
                      <p className="text-sm text-muted-foreground mt-2">
                        {matchmaker.personality}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <Button 
          className="w-full py-6 text-lg rounded-full"
          onClick={handleContinue}
          disabled={!selectedMatchmaker}
        >
          Continue with {selectedMatchmaker && MATCHMAKERS[selectedMatchmaker].name}
          <ArrowRight className="w-5 h-5 ml-2" />
        </Button>
      </div>
    </div>
  );
}
