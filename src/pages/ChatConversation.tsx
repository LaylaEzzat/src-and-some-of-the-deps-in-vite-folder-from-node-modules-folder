import { useState, useEffect, useRef } from 'react';
import { useRoute, useLocation } from 'wouter';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { ArrowLeft, Send, Loader2 } from 'lucide-react';

export default function ChatConversation() {
  const [, params] = useRoute('/conversation/:matchId');
  const [, setLocation] = useLocation();
  const { firebaseUser } = useAuth();
  const queryClient = useQueryClient();
  const [message, setMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const matchId = params?.matchId;

  // Fetch match details
  const { data: match } = useQuery({
    queryKey: ['match', matchId],
    queryFn: async () => {
      const response = await fetch(`/api/mutual-matches/${matchId}`);
      if (!response.ok) throw new Error('Failed to fetch match');
      return response.json();
    },
    enabled: !!matchId,
  });

  // Fetch messages
  const { data: messages, isLoading } = useQuery({
    queryKey: ['messages', matchId],
    queryFn: async () => {
      const response = await fetch(`/api/messages/match/${matchId}`);
      if (!response.ok) throw new Error('Failed to fetch messages');
      return response.json();
    },
    enabled: !!matchId,
    refetchInterval: 3000, // Poll every 3 seconds for new messages
  });

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: async (content: string) => {
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          matchId,
          senderId: firebaseUser?.uid,
          content,
        }),
      });
      if (!response.ok) throw new Error('Failed to send message');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['messages', matchId] });
      setMessage('');
    },
  });

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    sendMessageMutation.mutate(message);
  };

  const otherUser = match?.user1Id === firebaseUser?.uid ? match?.user2 : match?.user1;

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-[#f0f2f5]">
      {/* Header */}
      <div className="bg-[#075e54] text-white p-4 flex items-center gap-3 shadow-lg">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setLocation('/chat')}
          className="text-white hover:bg-white/10"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        
        <div className="w-10 h-10 rounded-full overflow-hidden bg-white/20">
          {otherUser?.primaryPhoto ? (
            <img 
              src={otherUser.primaryPhoto}
              alt={otherUser.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-2xl">
              💕
            </div>
          )}
        </div>
        
        <div>
          <h2 className="font-semibold">{otherUser?.name || 'Your Match'}</h2>
          <p className="text-xs opacity-80">Active now</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages?.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-2">You matched!</p>
            <p className="text-sm text-muted-foreground">Say hello to start the conversation 👋</p>
          </div>
        ) : (
          messages?.map((msg: any) => {
            const isOwn = msg.senderId === firebaseUser?.uid;
            return (
              <div
                key={msg.id}
                className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[75%] rounded-lg px-4 py-2 ${
                    isOwn
                      ? 'bg-[#dcf8c6] text-black'
                      : 'bg-white text-black shadow-sm'
                  }`}
                >
                  <p className="text-sm leading-relaxed break-words">{msg.content}</p>
                  <div className="flex items-center justify-end gap-2 mt-1">
                    <p className="text-xs opacity-60">
                      {new Date(msg.createdAt).toLocaleTimeString([], { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      })}
                    </p>
                    {isOwn && (
                      <span className="text-xs">
                        {msg.read ? '✓✓' : '✓'}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className="bg-[#f0f2f5] p-3 flex gap-2 border-t">
        <Input
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Type a message..."
          className="flex-1 bg-white border-none rounded-full px-4"
          disabled={sendMessageMutation.isPending}
        />
        <Button 
          type="submit" 
          size="icon"
          className="bg-[#075e54] hover:bg-[#064e47] rounded-full h-11 w-11 shrink-0"
          disabled={!message.trim() || sendMessageMutation.isPending}
        >
          {sendMessageMutation.isPending ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <Send className="w-5 h-5" />
          )}
        </Button>
      </form>
    </div>
  );
}
