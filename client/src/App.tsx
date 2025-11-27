import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { useEffect } from "react";
import { useGaiaStore } from "./store/useGaiaStore";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import AdminPanel from "./pages/AdminPanel";
import Campaigns from "./pages/Campaigns";
import Reports from "./pages/Reports";

function Router({
  isLoggedIn,
  isAdmin,
  onLogin,
  onLogout,
}: {
  isLoggedIn: boolean;
  isAdmin: boolean;
  onLogin: () => void;
  onLogout: () => void;
}) {
  // useEffect para simular a inicialização do estado do Zustand com o localStorage
  // Isso é necessário porque o Zustand-persist carrega o estado de forma assíncrona
  const { login, apiKey } = useGaiaStore();
  useEffect(() => {
    if (apiKey) {
      login(apiKey);
    }
  }, [apiKey, login]);
  if (!isLoggedIn) {
    return <Login onLoginSuccess={onLogin} />;
  }

  if (isAdmin) {
    return <AdminPanel onLogout={onLogout} />;
  }

  return (
    <Switch>
      <Route path="/" component={() => <Dashboard onLogout={onLogout} />} />
      <Route path="/campanhas" component={() => <Campaigns />} />
      <Route path="/relatorio/:id" component={({ id }: any) => <Reports campaignId={id} />} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const { logged, logout } = useGaiaStore();
  const isAdmin = false; // A lógica de admin será removida ou refeita no backend

  const handleLogin = () => {
    // O login agora é tratado diretamente pelo useGaiaStore
  };

  const handleLogout = () => {
    logout();
  };

  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router
            isLoggedIn={logged}
            isAdmin={isAdmin}
            onLogin={handleLogin}
            onLogout={handleLogout}
          />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
