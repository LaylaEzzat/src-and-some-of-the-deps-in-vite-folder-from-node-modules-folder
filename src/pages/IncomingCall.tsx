import { useState } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Phone, MessageSquare } from 'lucide-react';
import maeAvatar from '@assets/generated_images/Mae_AI_Secretary_Avatar_4eab6daf.png';

export default function IncomingCall() {
  const [, setLocation] = useLocation();
  const [ringing, setRinging] = useState(true);

  const handleChoice = (mode: 'call' | 'text') => {
    setRinging(false);
    setLocation(`/onboarding?mode=${mode}`);
  };

  return (
    <div className="h-screen w-full flex flex-col items-center justify-center bg-gradient-to-br from-card via-background to-accent/5 p-6">
      <div className="w-full max-w-md space-y-8 text-center">
        <div className={`relative inline-block ${ringing ? 'animate-pulse' : ''}`}>
          <div className="w-48 h-48 rounded-full bg-gradient-to-br from-primary to-secondary p-1 mx-auto">
            <div className="w-full h-full rounded-full bg-card p-2">
              <img 
                src={maeAvatar} 
                alt="Mae - Cupid Inc. Secretary"
                className="w-full h-full rounded-full object-cover"
              />
            </div>
          </div>
          {ringing && (
            <>
              <div className="absolute inset-0 rounded-full bg-primary/20 animate-ping" />
              <div 
                className="absolute inset-0 rounded-full bg-primary/10"
                style={{ 
                  animation: 'ping 2s cubic-bezier(0, 0, 0.2, 1) infinite',
                  animationDelay: '0.5s'
                }}
              />
            </>
          )}
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-foreground" style={{ fontFamily: 'Poppins, sans-serif' }}>
            Incoming Call
          </h1>
          <p className="text-xl text-primary font-medium">
            Destiny Desk
          </p>
          <p className="text-muted-foreground">
            Mae, Cupid Inc. Secretary
          </p>
        </div>

        <div className="flex flex-col gap-4 pt-8">
          <Button
            size="lg"
            onClick={() => handleChoice('call')}
            className="w-full text-lg py-6 rounded-full shadow-lg"
          >
            <Phone className="w-6 h-6 mr-2" />
            Call
          </Button>
          
          <Button
            size="lg"
            variant="outline"
            onClick={() => handleChoice('text')}
            className="w-full text-lg py-6 rounded-full"
          >
            <MessageSquare className="w-6 h-6 mr-2" />
            Text
          </Button>
        </div>

        <p className="text-sm text-muted-foreground pt-4 px-4">
          Her accent is a bit strong, she's from the south but she can definitely understand you. Come on! Give it a go and get to know Cupid Inc.
        </p>
      </div>
    </div>
  );
}
