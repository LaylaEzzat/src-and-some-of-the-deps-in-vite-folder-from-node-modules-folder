import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { BottomNav } from '@/components/BottomNav';
import { Send, Phone } from 'lucide-react';
import { MATCHMAKERS } from '@shared/schema';
import maeAvatar from '@assets/generated_images/Mae_AI_Secretary_Avatar_4eab6daf.png';
import astroAvatar from '@/assets/Aunty_Astra_Avatar.png';
import hitchAvatar from '@/assets/Wingman_Hitch_Avatar.png';
import hylaAvatar from '@/assets/Hyla_Avatar.png';

const matchmakerAvatars = {
  mae: maeAvatar,
  astra: astroAvatar,
  hitch: hitchAvatar,
  hyla: hylaAvatar,
};

export default function Matchmaker() {
  const [, setLocation] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const matchmakerId = (searchParams.get('matchmaker') || 'astra') as keyof typeof MATCHMAKERS;
  const mode = searchParams.get('mode') || 'text';
  
  const matchmaker = MATCHMAKERS[matchmakerId];
  const avatar = matchmakerAvatars[matchmakerId];
  
  const [message, setMessage] = useState('');
  const [chatMessages, setChatMessages] = useState<Array<{ role: 'matchmaker' | 'user'; content: string }>>([]);

  // Load ElevenLabs or Retell script for voice mode
  useEffect(() => {
    if (mode === 'call') {
      const script = document.createElement('script');
      script.src = 'https://unpkg.com/@elevenlabs/convai-widget-embed';
      script.async = true;
      script.type = 'text/javascript';
      document.body.appendChild(script);

      return () => {
        if (document.body.contains(script)) {
          document.body.removeChild(script);
        }
      };
    }
  }, [mode]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    setChatMessages(prev => [...prev, { role: 'user', content: message }]);
    setMessage('');

    // Simulate matchmaker response (replace with actual API call)
    setTimeout(() => {
      setChatMessages(prev => [
        ...prev,
        { role: 'matchmaker', content: `That's wonderful! Let me help you with that.` }
      ]);
    }, 1000);
  };

  const handleVoiceCall = () => {
    // Navigate to voice call page for this matchmaker
    setLocation(`/matchmaker?matchmaker=${matchmakerId}&mode=call`);
  };

  // VOICE MODE
  if (mode === 'call') {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-gradient-to-br from-primary via-secondary to-accent p-6">
        <div className="w-full max-w-md space-y-8 text-center">
          {/* Matchmaker Avatar */}
          <div className="relative inline-block">
            <div className="w-48 h-48 rounded-full bg-gradient-to-br from-primary/30 to-secondary/30 p-1 mx-auto">
              <div className="w-full h-full rounded-full bg-white p-2">
                <img 
                  src={avatar} 
                  alt={matchmaker.name}
                  className="w-full h-full rounded-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Title */}
          <div className="space-y-2">
            <h1 className="text-4xl font-bold text-white" style={{ fontFamily: 'Poppins, sans-serif' }}>
              {matchmaker.name}
            </h1>
            <p className="text-xl text-white/90 font-medium">
              {matchmaker.title}
            </p>
            <p className="text-white/80 text-sm">
              {matchmaker.personality}
            </p>
          </div>

          {/* Voice Widget Placeholder */}
          <div className="mt-8 bg-white/10 backdrop-blur-sm rounded-lg p-6 text-white">
            <p className="text-sm">Voice call feature coming soon!</p>
            <p className="text-xs mt-2 opacity-70">Switch to text chat below</p>
          </div>

          {/* Switch to Text */}
          <Button
            onClick={() => setLocation(`/matchmaker?matchmaker=${matchmakerId}&mode=text`)}
            className="mt-8 px-8 py-4 bg-white text-primary hover:bg-white/90 rounded-full text-lg font-semibold"
          >
            Switch to Text Chat
          </Button>
        </div>
      </div>
    );
  }

  // TEXT MODE - Cupid Inc Theme (Purple/Pink)
  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5">
      {/* Header - Cupid Inc Theme */}
      <div className="bg-gradient-to-r from-primary to-secondary text-white p-4 flex items-center gap-3 shadow-lg">
        <div className="w-12 h-12 rounded-full overflow-hidden bg-white/20 border-2 border-white/30">
          <img 
            src={avatar}
            alt={matchmaker.name}
            className="w-full h-full object-cover"
          />
        </div>
        
        <div className="flex-1">
          <h2 className="font-bold text-lg">{matchmaker.name}</h2>
          <p className="text-xs opacity-90">{matchmaker.title}</p>
        </div>

        {/* Voice Call Button */}
        <Button
          variant="ghost"
          size="icon"
          onClick={handleVoiceCall}
          className="text-white hover:bg-white/20 rounded-full"
        >
          <Phone className="w-5 h-5" />
        </Button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {chatMessages.length === 0 && (
          <div className="text-center py-12">
            <img 
              src={avatar}
              alt={matchmaker.name}
              className="w-24 h-24 rounded-full mx-auto mb-4 border-4 border-primary/20"
            />
            <p className="text-muted-foreground mb-2">
              Chat with {matchmaker.name}
            </p>
            <p className="text-sm text-muted-foreground/70">
              {matchmaker.description}
            </p>
          </div>
        )}

        {chatMessages.map((msg, index) => {
          const isOwn = msg.role === 'user';
          return (
            <div
              key={index}
              className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[75%] rounded-2xl px-4 py-3 ${
                  isOwn
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-card border border-primary/20 text-card-foreground'
                }`}
              >
                <p className="text-sm leading-relaxed break-words">{msg.content}</p>
                <p className="text-xs opacity-60 mt-1 text-right">
                  {new Date().toLocaleTimeString([], { 
                    hour: '2-digit', 
                    minute: '2-digit' 
                  })}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Input - Cupid Inc Theme */}
      <form onSubmit={handleSend} className="bg-background/80 backdrop-blur-sm p-3 flex gap-2 border-t border-primary/20">
        <Input
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={`Message ${matchmaker.name}...`}
          className="flex-1 bg-card border-primary/30 rounded-full px-4 focus-visible:ring-primary"
        />
        <Button 
          type="submit" 
          size="icon"
          className="bg-primary hover:bg-primary/90 rounded-full h-11 w-11 shrink-0"
          disabled={!message.trim()}
        >
          <Send className="w-5 h-5" />
        </Button>
      </form>

      <BottomNav />
    </div>
  );
}
