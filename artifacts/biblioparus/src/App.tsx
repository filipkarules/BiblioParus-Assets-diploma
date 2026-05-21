import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { ThemeProvider } from "next-themes";
import { Layout } from "@/components/layout";
import { useAuth } from "@/hooks/use-auth";

import { Landing, Login, Register, Dashboard } from "@/pages";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function ProtectedRoute({ component: Component, ...rest }: any) {
  const { isAuthenticated, isLoading } = useAuth();
  
  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }
  
  if (!isAuthenticated) {
    return <Redirect to="/login" />;
  }
  
  return <Component {...rest} />;
}

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Landing} />
        <Route path="/login" component={Login} />
        <Route path="/register" component={Register} />
        <ProtectedRoute path="/dashboard" component={Dashboard} />
        {/*
        <Route path="/materials" component={MaterialsList} />
        <ProtectedRoute path="/materials/new" component={MaterialForm} />
        <Route path="/materials/:id" component={MaterialDetail} />
        <ProtectedRoute path="/materials/:id/edit" component={MaterialForm} />
        <Route path="/subjects" component={SubjectsList} />
        <Route path="/profile/:id" component={Profile} />
        <ProtectedRoute path="/profile/settings" component={ProfileSettings} />
        <ProtectedRoute path="/admin" component={Admin} />
        <ProtectedRoute path="/bookmarks" component={Bookmarks} />
        */}
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
