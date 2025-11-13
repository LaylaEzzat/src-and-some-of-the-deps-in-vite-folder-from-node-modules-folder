// API client functions for all backend endpoints
import { apiRequest } from '@/lib/queryClient';
import type { InsertUser, InsertProfile, User, Profile, Match } from '@shared/schema';

// Users
export const createUser = (data: InsertUser) => 
  apiRequest<User>('POST', '/api/users', data);

export const getUser = (id: string) => 
  apiRequest<User>('GET', `/api/users/${id}`);

export const updateUser = (id: string, data: Partial<User>) =>
  apiRequest<User>('PATCH', `/api/users/${id}`, data);

// Profiles
export const createProfile = (data: InsertProfile) =>
  apiRequest<{ profile: Profile; analysis: any }>('POST', '/api/profiles', data);

export const getProfileByUserId = (userId: string) =>
  apiRequest<Profile>('GET', `/api/profiles/user/${userId}`);

export const updateProfile = (id: string, data: Partial<Profile>) =>
  apiRequest<Profile>('PATCH', `/api/profiles/${id}`, data);

// Matches
export const generateMatches = (userId: string) =>
  apiRequest<Match[]>('POST', '/api/matches/generate', { userId });

export const getMatches = (userId: string) =>
  apiRequest<Match[]>('GET', `/api/matches/user/${userId}`);

// Swipes
export const createSwipe = (data: { userId: string; targetUserId: string; action: 'like' | 'pass' }) =>
  apiRequest<{ swipe: any; mutual: boolean; matchId?: string; chatId?: string }>('POST', '/api/swipes', data);

// Likes
export const getLikes = (userId: string) =>
  apiRequest<User[]>('GET', `/api/likes/${userId}`);

// Matchmaker chat
export const chatWithMatchmaker = (data: { userId: string; matchmakerId: string; message: string }) =>
  apiRequest<{ response: string; messages: any[] }>('POST', '/api/matchmaker/chat', data);

// Voice
export const generateVoice = async (character: string, text: string) => {
  const response = await fetch('/api/voice/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ character, text }),
  });
  
  if (!response.ok) {
    throw new Error('Failed to generate voice');
  }
  
  return response.blob();
};

export const getVoiceGreeting = (character: string) =>
  apiRequest<{ greeting: string }>('GET', `/api/voice/greeting/${character}`);

// Messages
export const getMessages = (chatId: string) =>
  apiRequest<any[]>('GET', `/api/messages/chat/${chatId}`);

export const createMessage = (data: { chatId: string; senderId: string; content: string }) =>
  apiRequest<any>('POST', '/api/messages', data);
