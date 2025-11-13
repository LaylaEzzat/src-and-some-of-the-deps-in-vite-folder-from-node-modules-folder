import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Phone } from 'lucide-react';
import hylaAvatar from '@/assets/Hyla_Avatar.png';

declare global {
  interface Window {
    RetellWebClient: any;
  }
}

export default function HylaVoiceCall() {
  const [, setLocation] = useLocation();
  const [isConnected, setIsConnected] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [retellClient, setRetellClient] = useState<any>(null);

  useEffect(() => {
    // Load Retell Web Client
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/retell-client-js-sdk@2.3.0/dist/web/index.js';
    script.async = true;
    
    script.onload = () => {
      initRetellClient();
    };
    
    document.body.appendChild(script);

    return () => {
      if (retellClient) {
        retellClient.stopCall();
      }
      if (document.body.contains(script)) {
        document.body.removeChild(script);
      }
    };
  }, []);

  const initRetellClient = async () => {
    try {
      if (!window.RetellWebClient) {
        console.error('Retell SDK not loaded');
        return;
      }

      const client = new window.RetellWebClient();
      
      // Set up event listeners
      client.on('call_started', () => {
        console.log('Call started with Hyla');
        setIsConnected(true);
      });

      client.on('call_ended', () => {
        console.log('Call ended');
        setIsConnected(false);
      });

      client.on('agent_start_talking', () => {
        setIsSpeaking(true);
      });

      client.on('agent_stop_talking', () => {
        setIsSpeaking(false);
      });

      client.on('error', (error: any) => {
        console.error('Retell error:', error);
      });

      setRetellClient(client);

      // Start call with Hyla's agent
      // NOTE: You need to get a call access token from your backend
      // For now, this will need backend integration
      await startCall(client);
    } catch (error) {
      console.error('Failed to initialize Retell:', error);
    }
  };

  const startCall = async (client: any) => {
    try {
      // TODO: You need to create a backend endpoint that calls Retell API
      // to get an access token, then use it here
      
      // Example backend endpoint:
      // const response = await fetch('http://localhost:3000/api/retell/start-call', {
      //   method: 'POST',
      //   body: JSON.stringify({ agent_id: 'YOUR_HYLA_AGENT_ID' })
      // });
      // const { access_token } = await response.json();
      
      // For now, show instructions
      console.log('⚠️ Retell integration requires backend setup');
      console.log('See RETELL-SETUP.md for instructions');
    } catch (error) {
      console.error('Failed to start call:', error);
    }
  };

  const handleEndCall = () => {
    if (retellClient) {
      retellClient.stopCall();
    }
    setLocation('/dashboard');
  };

  return (
    <div className="h-screen w-full flex flex-col items-center justify-center bg-gradient-to-br from-pink-500 via-rose-500 to-purple-500 p-6">
      <div className="w-full max-w-md space-y-8 text-center">
        {/* Hyla Avatar */}
        <div className="relative inline-block">
          <div className={`w-48 h-48 rounded-full bg-gradient-to-br from-pink-400 to-purple-400 p-1 mx-auto ${
            isSpeaking ? 'animate-pulse' : ''
          }`}>
            <div className="w-full h-full rounded-full bg-white p-2">
              <img 
                src={hylaAvatar} 
                alt="Hyla - Hybrid Matchmaker"
                className="w-full h-full rounded-full object-cover"
              />
            </div>
          </div>
          {isSpeaking && (
            <div className="absolute inset-0 rounded-full bg-pink-400/20 animate-ping" />
          )}
        </div>

        {/* Title */}
        <div className="space-y-2">
          <h1 className="text-4xl font-bold text-white" style={{ fontFamily: 'Poppins, sans-serif' }}>
            Hyla
          </h1>
          <p className="text-xl text-white/90 font-medium">
            Hybrid Matchmaker
          </p>
          <p className="text-white/80">
            {isConnected 
              ? (isSpeaking ? 'Speaking...' : 'Listening...') 
              : 'Setting up Retell AI...'}
          </p>
        </div>

        {/* Setup Notice */}
        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 text-white/90 text-sm">
          <p className="font-semibold mb-2">⚠️ Retell AI Setup Required</p>
          <p>Hyla uses Retell AI. Check RETELL-SETUP.md for backend integration instructions.</p>
        </div>

        {/* Connection Status */}
        <div className="flex items-center justify-center gap-2 text-white/80 text-sm">
          <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-400' : 'bg-yellow-400'}`} />
          {isConnected ? 'Connected' : 'Waiting for backend setup'}
        </div>

        {/* End Call Button */}
        <Button
          onClick={handleEndCall}
          size="lg"
          className="rounded-full px-8 py-6 bg-red-500 hover:bg-red-600"
        >
          <Phone className="w-6 h-6 mr-2 rotate-[135deg]" />
          End Call
        </Button>
      </div>
    </div>
  );
}
