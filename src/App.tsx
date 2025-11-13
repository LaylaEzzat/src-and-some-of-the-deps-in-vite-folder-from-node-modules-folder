import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { LoadingScreen } from "@/components/LoadingScreen";
import NotFound from "@/pages/not-found";
import Login from "@/pages/Login";
import IncomingCall from "@/pages/IncomingCall";
import Onboarding from "@/pages/Onboarding";
import ProfilingIntegrated from "@/pages/ProfilingIntegrated";
import DiscoverIntegrated from "@/pages/DiscoverIntegrated";
import Matchmaker from "@/pages/Matchmaker";
import LikedYou from "@/pages/LikedYou";
import Chat from "@/pages/Chat";
import Profile from "@/pages/Profile";
import EditProfile from "@/pages/EditProfile";
import Settings from "@/pages/Settings";

function ProtectedRoute({ component: Component, ...rest }: any) {
  const { firebaseUser, loading } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  if (!firebaseUser) {
    return <Redirect to="/login" />;
  }

  return <Component {...rest} />;
}

function Router() {
  const { firebaseUser, loading } = useAuth();

  if (loading) {
    return <LoadingScreen message="Initializing Cupid Inc..." />;
  }

  return (
    <Switch>
      <Route path="/login" component={Login} />
      
      {/* Protected Routes */}
      <Route path="/incoming-call">
        {() => <ProtectedRoute component={IncomingCall} />}
      </Route>
      <Route path="/onboarding">
        {() => <ProtectedRoute component={Onboarding} />}
      </Route>
      <Route path="/profiling">
        {() => <ProtectedRoute component={ProfilingIntegrated} />}
      </Route>
      <Route path="/discover">
        {() => <ProtectedRoute component={DiscoverIntegrated} />}
      </Route>
      <Route path="/matchmaker">
        {() => <ProtectedRoute component={Matchmaker} />}
      </Route>
      <Route path="/liked">
        {() => <ProtectedRoute component={LikedYou} />}
      </Route>
      <Route path="/chat">
        {() => <ProtectedRoute component={Chat} />}
      </Route>
      <Route path="/profile">
        {() => <ProtectedRoute component={Profile} />}
      </Route>
      <Route path="/profile/edit">
        {() => <ProtectedRoute component={EditProfile} />}
      </Route>
      <Route path="/settings">
        {() => <ProtectedRoute component={Settings} />}
      </Route>
      
      {/* Default route */}
      <Route path="/">
        {() => firebaseUser ? <Redirect to="/incoming-call" /> : <Redirect to="/login" />}
      </Route>
      
      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
