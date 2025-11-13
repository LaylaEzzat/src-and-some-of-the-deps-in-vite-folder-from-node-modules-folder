import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import { auth, onAuthChange } from '@/lib/firebase';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createUser, getUser, getProfileByUserId } from '@/lib/api';
import type { User, Profile } from '@shared/schema';

interface AuthContextType {
  firebaseUser: FirebaseUser | null;
  appUser: User | null;
  profile: Profile | null;
  loading: boolean;
  isOnboarded: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  firebaseUser: null,
  appUser: null,
  profile: null,
  loading: true,
  isOnboarded: false,
  signOut: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const queryClient = useQueryClient();

  useEffect(() => {
    const unsubscribe = onAuthChange((user) => {
      setFirebaseUser(user);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  // Create/fetch app user
  const createUserMutation = useMutation({
    mutationFn: createUser,
    onSuccess: (data) => {
      queryClient.setQueryData(['user', firebaseUser?.uid], data);
    },
  });

  const { data: appUser } = useQuery({
    queryKey: ['user', firebaseUser?.uid],
    queryFn: () => getUser(firebaseUser!.uid),
    enabled: !!firebaseUser?.uid,
    retry: false,
  });

  // Auto-create DB user if doesn't exist
  useEffect(() => {
    if (firebaseUser && !appUser && !createUserMutation.isPending) {
      createUserMutation.mutate({
        firebaseUid: firebaseUser.uid,
        email: firebaseUser.email || '',
        displayName: firebaseUser.displayName || '',
        photoUrl: firebaseUser.photoURL || undefined,
      });
    }
  }, [firebaseUser, appUser]);

  // Fetch profile
  const { data: profile } = useQuery({
    queryKey: ['profile', firebaseUser?.uid],
    queryFn: () => getProfileByUserId(firebaseUser!.uid),
    enabled: !!firebaseUser?.uid,
    retry: false,
  });

  const signOut = async () => {
    await auth.signOut();
    queryClient.clear();
  };

  return (
    <AuthContext.Provider value={{
      firebaseUser,
      appUser: appUser || null,
      profile: profile || null,
      loading,
      isOnboarded: !!profile?.onboardingComplete,
      signOut,
    }}>
      {children}
    </AuthContext.Provider>
  );
}
