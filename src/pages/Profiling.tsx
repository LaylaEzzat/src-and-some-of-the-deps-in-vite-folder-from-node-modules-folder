import { useState } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MATCHMAKERS, MatchmakerId } from '@shared/schema';
import { Loader2, Send } from 'lucide-react';
import astroAvatar from '@assets/generated_images/Aunty_Astro_Matchmaker_c0e750b3.png';
import hitchAvatar from '@assets/generated_images/Wingman_Hitch_Matchmaker_22c07b19.png';
import hylaAvatar from '@assets/generated_images/Hyla_Hybrid_Matchmaker_5850a1cb.png';

const avatarMap: Record<MatchmakerId, string> = {
  'aunty-astro': astroAvatar,
  'wingman-hitch': hitchAvatar,
  'hyla-hybrid': hylaAvatar,
};

export default function Profiling() {
  const [, setLocation] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const matchmakerId = (searchParams.get('matchmaker') || 'aunty-astro') as MatchmakerId;
  const matchmaker = MATCHMAKERS[matchmakerId];
  const avatar = avatarMap[matchmakerId];

  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [loading, setLoading] = useState(false);

  const questions = [
    "What brings you here today, darling? What kind of connection are you seeking?",
    "What personality traits do you find most attractive in a partner?",
    "Do you recharge alone or with people? Are you more introverted or extroverted?",
    matchmakerId === 'aunty-astro' ? "What's your birth date and time? I'll need this for your chart!" : "What's your MBTI type, if you know it?",
    "What are your deal-breakers in a relationship?",
    "Describe your ideal date night.",
    "What are you most passionate about in life?",
    "How do you handle conflict in relationships?",
    "What does your perfect Sunday look like?",
    "One last question: What makes you feel most loved?",
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentAnswer.trim()) return;

    const newAnswers = { ...answers, [questionIndex]: currentAnswer };
    setAnswers(newAnswers);
    setCurrentAnswer('');

    if (questionIndex < questions.length - 1) {
      setQuestionIndex(questionIndex + 1);
    } else {
      // Profiling complete
      setLoading(true);
      setTimeout(() => {
        setLocation('/discover');
      }, 2000);
    }
  };

  const progress = ((questionIndex + 1) / questions.length) * 100;

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-background via-card to-accent/5 p-4 pb-32">
      <div className="max-w-2xl mx-auto space-y-6 pt-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-primary/20 to-accent/20 p-1">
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
            <p className="text-sm text-muted-foreground">Getting to know you...</p>
          </div>
        </div>

        {/* Progress */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>Question {questionIndex + 1} of {questions.length}</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-primary to-secondary transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Question */}
        {!loading && (
          <Card className="animate-in fade-in slide-in-from-bottom duration-500">
            <CardContent className="p-6 space-y-6">
              <div className="space-y-2">
                <Label className="text-lg font-medium text-foreground">
                  {questions[questionIndex]}
                </Label>
                <p className="text-sm text-muted-foreground">
                  Take your time and be honest - this helps me find your perfect match!
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {questionIndex === 0 && (
                  <Select value={currentAnswer} onValueChange={setCurrentAnswer}>
                    <SelectTrigger data-testid="select-looking-for">
                      <SelectValue placeholder="Select what you're looking for..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="long-term">Long-term relationship</SelectItem>
                      <SelectItem value="casual">Something casual and fun</SelectItem>
                      <SelectItem value="friendship">Travel buddy / adventure partner</SelectItem>
                      <SelectItem value="marriage">Looking for marriage</SelectItem>
                    </SelectContent>
                  </Select>
                )}
                
                {questionIndex !== 0 && (
                  <Textarea
                    value={currentAnswer}
                    onChange={(e) => setCurrentAnswer(e.target.value)}
                    placeholder="Share your thoughts..."
                    className="min-h-[120px] resize-none"
                    data-testid="textarea-answer"
                  />
                )}

                <div className="flex gap-3">
                  {questionIndex > 0 && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setQuestionIndex(questionIndex - 1)}
                      data-testid="button-previous"
                    >
                      Previous
                    </Button>
                  )}
                  <Button 
                    type="submit" 
                    className="flex-1"
                    disabled={!currentAnswer.trim()}
                    data-testid="button-next"
                  >
                    {questionIndex === questions.length - 1 ? 'Finish' : 'Next'}
                    <Send className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Loading State */}
        {loading && (
          <Card className="animate-in fade-in duration-500">
            <CardContent className="p-12 text-center space-y-4">
              <Loader2 className="w-12 h-12 mx-auto text-primary animate-spin" />
              <div>
                <h3 className="text-xl font-bold">Analyzing your profile...</h3>
                <p className="text-muted-foreground mt-2">
                  {matchmakerId === 'aunty-astro' && "Consulting the stars..."}
                  {matchmakerId === 'wingman-hitch' && "Crunching the personality data..."}
                  {matchmakerId === 'hyla-hybrid' && "Blending astrology and psychology..."}
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
