import { useState } from 'react';
import { useLocation } from 'wouter';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { MATCHMAKERS, MatchmakerId } from '@shared/schema';
import { Loader2, Send } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import astroAvatar from '@/assets/Aunty_Astra_Avatar.png';
import hitchAvatar from '@/assets/Wingman_Hitch_Avatar.png';
import hylaAvatar from '@/assets/Hyla_Avatar.png';

const avatarMap: Record<MatchmakerId, string> = {
  mae: astroAvatar,
  astra: astroAvatar,
  hitch: hitchAvatar,
  hyla: hylaAvatar,
};

const answerSchema = z.object({
  answer: z.string().min(1, 'Please provide an answer'),
});

export default function ProfilingIntegrated() {
  const [, setLocation] = useLocation();
  const { firebaseUser } = useAuth();
  const { toast } = useToast();
  const searchParams = new URLSearchParams(window.location.search);
  const matchmakerId = (searchParams.get('matchmaker') || 'astra') as MatchmakerId;
  const matchmaker = MATCHMAKERS[matchmakerId];
  const avatar = avatarMap[matchmakerId];

  const [questionIndex, setQuestionIndex] = useState(0);
  const [conversationMessages, setConversationMessages] = useState<Array<{ role: string; content: string }>>([]);

  const form = useForm<z.infer<typeof answerSchema>>({
    resolver: zodResolver(answerSchema),
    defaultValues: { answer: '' },
  });

  const questions = [
    "What brings you here today? What kind of connection are you seeking?",
    "Tell me about yourself - what makes you unique?",
    "What are your interests and hobbies?",
    "What qualities are most important to you in a partner?",
    "Where do you see yourself in 5 years?",
    "What's your ideal first date?",
  ];

  const profileMutation = useMutation({
    mutationFn: async (data: { userId: string; conversationMessages: any[]; matchmakerId: string }) => {
      console.log('Sending to backend:', data);
      const response = await fetch('/api/profiles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        const error = await response.json();
        console.error('Backend error:', error);
        throw new Error(error.error || 'Failed to create profile');
      }
      
      return response.json();
    },
    onSuccess: (data) => {
      console.log('Profile created:', data);
      toast({
        title: 'Profile Complete! 🎉',
        description: 'Your matchmaker is finding your perfect matches.',
      });
      setLocation('/discover');
    },
    onError: (error: any) => {
      console.error('Profile creation error:', error);
      toast({
        title: 'Error Creating Profile',
        description: error.message || 'Please try again or contact support',
        variant: 'destructive',
      });
    },
  });

  const handleNext = (data: z.infer<typeof answerSchema>) => {
    const currentQuestion = questions[questionIndex];
    
    // Add matchmaker question
    const newMessages = [
      ...conversationMessages,
      { role: 'matchmaker', content: currentQuestion },
      { role: 'user', content: data.answer },
    ];
    
    setConversationMessages(newMessages);
    
    if (questionIndex < questions.length - 1) {
      setQuestionIndex(questionIndex + 1);
      form.reset();
    } else {
      // All questions answered - send to backend in format it expects
      const profileData = {
        userId: firebaseUser!.uid,
        conversationMessages: newMessages,
        matchmakerId: matchmakerId,
      };
      
      console.log('Submitting profile:', profileData);
      profileMutation.mutate(profileData);
    }
  };

  const currentQuestion = questions[questionIndex];
  const progress = ((questionIndex + 1) / questions.length) * 100;
  const userAnswers = conversationMessages.filter(m => m.role === 'user');

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-background via-card to-accent/5 p-4 pb-24">
      <div className="max-w-2xl mx-auto space-y-6 pt-8">
        {/* Matchmaker Header */}
        <div className="text-center space-y-4">
          <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-primary/20 to-accent/20 p-1">
            <img 
              src={avatar} 
              alt={matchmaker.name}
              className="w-full h-full rounded-full object-cover"
            />
          </div>
          <div>
            <h2 className="text-2xl font-bold" style={{ fontFamily: 'Poppins, sans-serif' }}>
              {matchmaker.name}
            </h2>
            <p className="text-sm text-primary font-medium">{matchmaker.title}</p>
            <p className="text-sm text-muted-foreground mt-1">{matchmaker.personality}</p>
          </div>
        </div>

        {/* Progress */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Question {questionIndex + 1} of {questions.length}</span>
            <span className="text-primary font-medium">{Math.round(progress)}%</span>
          </div>
          <div className="w-full bg-muted rounded-full h-2">
            <div 
              className="bg-primary h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Question Card */}
        <Card className="animate-in fade-in slide-in-from-bottom duration-500">
          <CardContent className="p-6">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleNext)} className="space-y-6">
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold leading-relaxed">
                    {currentQuestion}
                  </h3>
                  
                  <FormField
                    control={form.control}
                    name="answer"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Textarea
                            placeholder="Share your thoughts..."
                            className="min-h-[120px] resize-none"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="flex gap-3">
                  {questionIndex > 0 && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setQuestionIndex(questionIndex - 1)}
                      className="flex-1"
                      disabled={profileMutation.isPending}
                    >
                      Previous
                    </Button>
                  )}
                  
                  <Button 
                    type="submit" 
                    className="flex-1"
                    disabled={profileMutation.isPending}
                  >
                    {profileMutation.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Creating Profile...
                      </>
                    ) : questionIndex < questions.length - 1 ? (
                      <>
                        Next Question
                        <Send className="w-4 h-4 ml-2" />
                      </>
                    ) : (
                      <>
                        Complete Profile
                        <Send className="w-4 h-4 ml-2" />
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>

        {/* Previous Answers */}
        {userAnswers.length > 0 && (
          <Card className="bg-muted/50">
            <CardContent className="p-4">
              <h4 className="text-sm font-semibold mb-3">Your Previous Answers</h4>
              <div className="space-y-2 text-sm">
                {userAnswers.map((msg, idx) => (
                  <div key={idx} className="border-l-2 border-primary pl-3">
                    <p className="text-muted-foreground text-xs">Question {idx + 1}</p>
                    <p className="mt-1">{msg.content}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
