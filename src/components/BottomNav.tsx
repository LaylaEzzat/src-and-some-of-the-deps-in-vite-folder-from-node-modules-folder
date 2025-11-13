import { Link, useLocation } from 'wouter';
import { Sparkles, MessageCircle, Heart, MessageSquare, User } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface BottomNavProps {
  likedCount?: number;
  chatCount?: number;
}

export function BottomNav({ likedCount = 0, chatCount = 0 }: BottomNavProps) {
  const [location] = useLocation();

  const tabs = [
    { icon: Sparkles, label: 'Discover', path: '/discover', testId: 'tab-discover' },
    { icon: MessageCircle, label: 'Matchmaker', path: '/matchmaker', testId: 'tab-matchmaker' },
    { icon: Heart, label: 'Liked You', path: '/liked', testId: 'tab-liked', badge: likedCount },
    { icon: MessageSquare, label: 'Chat', path: '/chat', testId: 'tab-chat', badge: chatCount },
    { icon: User, label: 'Profile', path: '/profile', testId: 'tab-profile' },
  ];

  return (
    <nav 
      className="fixed bottom-0 left-0 right-0 bg-card border-t border-card-border z-50 safe-area-inset-bottom"
      data-testid="bottom-navigation"
    >
      <div className="max-w-lg mx-auto flex items-center justify-around px-2 py-2">
        {tabs.map((tab) => {
          const isActive = location === tab.path;
          const Icon = tab.icon;
          
          return (
            <Link key={tab.path} href={tab.path}>
              <button
                data-testid={tab.testId}
                className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-all relative ${
                  isActive 
                    ? 'text-primary' 
                    : 'text-muted-foreground hover-elevate active-elevate-2'
                }`}
              >
                <div className="relative">
                  <Icon 
                    className={`w-6 h-6 transition-transform ${isActive ? 'scale-110' : ''}`}
                    strokeWidth={isActive ? 2.5 : 2}
                  />
                  {tab.badge && tab.badge > 0 && (
                    <Badge 
                      variant="destructive" 
                      className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-[10px]"
                      data-testid={`badge-${tab.label.toLowerCase()}`}
                    >
                      {tab.badge > 9 ? '9+' : tab.badge}
                    </Badge>
                  )}
                </div>
                <span className={`text-xs font-medium ${isActive ? 'font-semibold' : ''}`}>
                  {tab.label}
                </span>
              </button>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
