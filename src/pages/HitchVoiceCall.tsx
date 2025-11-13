import { useEffect, useState, useRef } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Mic, MicOff, Phone } from 'lucide-react';
import hitchAvatar from '@/assets/Wingman_Hitch_Avatar.png';

export default function HitchVoiceCall() {
  const [, setLocation] = useLocation();
  const [isConnected, setIsConnected] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    connectToHitch();
    return () => {
      disconnect();
    };
  }, []);

  const connectToHitch = async () => {
    try {
      // Get microphone access
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      // Create audio context
      audioContextRef.current = new AudioContext({ sampleRate: 16000 });

      // Connect to Hitch's backend
      const ws = new WebSocket('ws://localhost:8000/ws');
      wsRef.current = ws;

      ws.onopen = () => {
        console.log('✅ Connected to Hitch');
        setIsConnected(true);
        setError(null);
      };

      ws.onmessage = async (event) => {
        // Handle audio response from Hitch
        if (event.data instanceof Blob) {
          playAudio(event.data);
        } else {
          console.log('Hitch:', event.data);
        }
      };

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        setError('Failed to connect to Hitch. Make sure the backend is running.');
        setIsConnected(false);
      };

      ws.onclose = () => {
        console.log('❌ Disconnected from Hitch');
        setIsConnected(false);
      };

      // Start capturing audio
      startAudioCapture(stream);
    } catch (error) {
      console.error('Failed to connect:', error);
      setError('Failed to access microphone or connect to Hitch');
    }
  };

  const startAudioCapture = (stream: MediaStream) => {
    const audioContext = audioContextRef.current;
    if (!audioContext) return;

    const source = audioContext.createMediaStreamSource(stream);
    const processor = audioContext.createScriptProcessor(4096, 1, 1);

    processor.onaudioprocess = (e) => {
      if (isMuted || !wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;

      const inputData = e.inputBuffer.getChannelData(0);
      const outputData = new Int16Array(inputData.length);

      // Convert float32 to int16
      for (let i = 0; i < inputData.length; i++) {
        const s = Math.max(-1, Math.min(1, inputData[i]));
        outputData[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
      }

      // Send audio to Hitch
      wsRef.current.send(outputData.buffer);
    };

    source.connect(processor);
    processor.connect(audioContext.destination);
  };

  const playAudio = async (audioBlob: Blob) => {
    const audioContext = audioContextRef.current;
    if (!audioContext) return;

    setIsSpeaking(true);
    const arrayBuffer = await audioBlob.arrayBuffer();
    const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
    
    const source = audioContext.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(audioContext.destination);
    source.start();

    source.onended = () => {
      setIsSpeaking(false);
    };
  };

  const disconnect = () => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
  };

  const handleEndCall = () => {
    disconnect();
    setLocation('/dashboard');
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  return (
    <div className="h-screen w-full flex flex-col items-center justify-center bg-gradient-to-br from-blue-500 via-blue-600 to-cyan-500 p-6">
      <div className="w-full max-w-md space-y-8 text-center">
        {/* Hitch Avatar */}
        <div className="relative inline-block">
          <div className={`w-48 h-48 rounded-full bg-gradient-to-br from-blue-400 to-cyan-400 p-1 mx-auto ${
            isSpeaking ? 'animate-pulse' : ''
          }`}>
            <div className="w-full h-full rounded-full bg-white p-2">
              <img 
                src={hitchAvatar} 
                alt="Wingman Hitch"
                className="w-full h-full rounded-full object-cover"
              />
            </div>
          </div>
          {isSpeaking && (
            <div className="absolute inset-0 rounded-full bg-blue-400/20 animate-ping" />
          )}
        </div>

        {/* Title */}
        <div className="space-y-2">
          <h1 className="text-4xl font-bold text-white" style={{ fontFamily: 'Poppins, sans-serif' }}>
            Wingman Hitch
          </h1>
          <p className="text-xl text-white/90 font-medium">
            {isConnected ? (
              isSpeaking ? 'Speaking...' : 'Listening...'
            ) : 'Connecting...'}
          </p>
          {error && (
            <p className="text-sm text-red-200 bg-red-500/20 rounded-lg p-3 mt-2">
              {error}
            </p>
          )}
        </div>

        {/* Connection Status */}
        <div className="flex items-center justify-center gap-2 text-white/80 text-sm">
          <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-400' : 'bg-red-400'}`} />
          {isConnected ? 'Connected' : 'Disconnected'}
        </div>

        {/* Controls */}
        <div className="flex gap-4 justify-center">
          <Button
            onClick={toggleMute}
            size="lg"
            variant="secondary"
            className="rounded-full w-16 h-16"
            disabled={!isConnected}
          >
            {isMuted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
          </Button>

          <Button
            onClick={handleEndCall}
            size="lg"
            className="rounded-full w-16 h-16 bg-red-500 hover:bg-red-600"
          >
            <Phone className="w-6 h-6 rotate-[135deg]" />
          </Button>
        </div>

        {/* Instructions */}
        <p className="text-white/60 text-sm">
          {isConnected 
            ? "Speak naturally - Hitch is listening" 
            : "Make sure Hitch's backend is running on port 8000"}
        </p>
      </div>
    </div>
  );
}
