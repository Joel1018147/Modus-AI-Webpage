import { useEffect } from "react";
import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "framer-motion";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { trackPageView } from "@/lib/tiktok";
import TikTokDebugPanel from "@/components/dev/TikTokDebugPanel";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import Details from "@/pages/details";
import Launch from "@/pages/launch";
import { LAUNCH_PATH } from "@/data/launch";
import { Footer } from "@/components/layout/Footer";
import { NeuralField } from "@/components/visual/NeuralField";
import { useButtonRipple } from "@/lib/motion";

const queryClient = new QueryClient();

function Router() {
  const [location] = useLocation();

  // Fire a TikTok page view on every SPA route change (the base snippet only
  // fires once on the initial full-page load).
  useEffect(() => {
    trackPageView();
  }, [location]);

  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/details" component={Details} />
      <Route path={LAUNCH_PATH} component={Launch} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  useButtonRipple();
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <LanguageProvider>
          {/* Every animation on the site honours the visitor's reduced-motion setting. */}
          <MotionConfig reducedMotion="user">
          {/* The live background: behind every page, never in the way. */}
          <NeuralField />
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
            {/* One footer for every route. It carries the legal identity of the
                company, so it must not be per-page: a page that forgot it would
                be a page where the entity is unnamed. */}
            <Footer />
          </WouterRouter>
          </MotionConfig>
          <Toaster />
          <TikTokDebugPanel />
        </LanguageProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
