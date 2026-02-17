import { useState } from "react";
import { Route, Switch, useLocation } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import NotFound from "@/pages/not-found";
import Purchase from "@/pages/Purchase";
import Sales from "@/pages/Sales";
import Inventory from "@/pages/Inventory";
import GenerateQR from "@/pages/GenerateQR";
import { ShoppingCart, Tag, Package, QrCode } from "lucide-react";
import { cn } from "@/lib/utils";

function Navigation() {
  const [location, setLocation] = useLocation();

  const tabs = [
    { name: "Zakup", path: "/purchase", icon: ShoppingCart },
    { name: "Sprzedaż", path: "/sales", icon: Tag },
    { name: "Magazyn", path: "/", icon: Package },
    { name: "QR", path: "/generate", icon: QrCode },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-t border-border pb-safe">
      <div className="flex justify-around items-center h-16">
        {tabs.map((tab) => {
          const isActive = location === tab.path || (tab.path === "/" && location === "/");
          const Icon = tab.icon;
          return (
            <button
              key={tab.path}
              onClick={() => setLocation(tab.path)}
              className={cn(
                "flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors duration-200",
                isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className={cn("h-6 w-6", isActive && "animate-pulse")} />
              <span className="text-[10px] font-medium uppercase tracking-wider">{tab.name}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

function Router() {
  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 max-w-4xl mx-auto w-full">
        <Switch>
        <Route path="/" component={Inventory} />
        <Route path="/purchase" component={Purchase} />
        <Route path="/sales" component={Sales} />
        <Route path="/generate" component={GenerateQR} />
        <Route component={NotFound} />
        </Switch>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
        <div className="flex flex-col h-screen w-full bg-background text-foreground antialiased selection:bg-primary selection:text-primary-foreground">
            <Router />
            <Navigation />
            <Toaster />
        </div>
    </QueryClientProvider>
  );
}

export default App;
