import { useEffect } from "react";
import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import Home from "@/pages/home";
import GhostAIPage from "@/pages/ghostai-page";
import SSIPage from "@/pages/ssi-page";
import SectorsPage from "@/pages/sectors-page";
import EcosystemPage from "@/pages/ecosystem-page";
import PortfolioPage from "@/pages/portfolio-page";
import WatchlistsPage from "@/pages/watchlists-page";
import SettingsPage from "@/pages/settings-page";
import EtfPage from "@/pages/etf-page";
import SosoTokenPage from "@/pages/soso-token-page";
import SSILeaderboardPage from "@/pages/ssi-leaderboard-page";
import SSIRotationPage from "@/pages/ssi-rotation-page";
import EtfSsiPage from "@/pages/etf-ssi-page";
import DevStatusPage from "@/pages/dev-status-page";
import ChangelogPage from "@/pages/changelog-page";

const queryClient = new QueryClient();

function App() {
  useEffect(() => {
    document.documentElement.classList.add("dark");
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL?.replace(/\/$/, "")}>
          <Switch>
            <Route path="/" component={Home} />
            <Route path="/terminal" component={Dashboard} />
            <Route path="/ghostai" component={GhostAIPage} />
            <Route path="/ssi" component={SSIPage} />
            <Route path="/ssi/leaderboard" component={SSILeaderboardPage} />
            <Route path="/ssi/rotation" component={SSIRotationPage} />
            <Route path="/sectors" component={SectorsPage} />
            <Route path="/ecosystem" component={EcosystemPage} />
            <Route path="/etf" component={EtfPage} />
            <Route path="/etf/vs-ssi" component={EtfSsiPage} />
            <Route path="/soso-token" component={SosoTokenPage} />
            <Route path="/portfolio" component={PortfolioPage} />
            <Route path="/watchlists" component={WatchlistsPage} />
            <Route path="/settings" component={SettingsPage} />
            <Route path="/dev-status" component={DevStatusPage} />
            <Route path="/changelog" component={ChangelogPage} />
            <Route component={NotFound} />
          </Switch>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
