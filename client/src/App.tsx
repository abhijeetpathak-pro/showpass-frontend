import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Showtimes from "./pages/Showtimes";
import SeatBooking from "./pages/SeatBooking";
import NotFound from "./pages/NotFound";

export function AppShell() {
  return (
    <div className="min-h-screen bg-[#08090b] text-[#f8f2e7]">
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/showtimes.html" component={Showtimes} />
        <Route path="/seat-booking.html" component={SeatBooking} />
        <Route path="/404" component={NotFound} />
        <Route component={NotFound} />
      </Switch>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster theme="dark" position="top-right" />
          <AppShell />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
