import "./global.css";

import { Toaster } from "@/components/ui/toaster";
import { createRoot } from "react-dom/client";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { POSProvider } from "./contexts/POSContext";
import { initializeDemoData } from "./utils/initializeDemoData";
import Login from "./components/Login";
import Layout from "./components/Layout";
import Index from "./pages/Index";
import POS from "./pages/POS";
import Products from "./pages/Products";
import Customers from "./pages/Customers";
import Reports from "./pages/Reports";
import NotFound from "./pages/NotFound";
import Settings from "./pages/Settings";
import { useEffect } from "react";

const queryClient = new QueryClient();

// Initialize demo data on app start
initializeDemoData();

function AppContent() {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Login />;
  }

  return (
    <POSProvider>
      <BrowserRouter>
        <Routes>
          <Route
            path="/"
            element={
              <Layout currentPage="pos">
                <POS />
              </Layout>
            }
          />
          <Route
            path="/products"
            element={
              <Layout currentPage="products">
                <Products />
              </Layout>
            }
          />
          <Route
            path="/customers"
            element={
              <Layout currentPage="customers">
                <Customers />
              </Layout>
            }
          />
          <Route
            path="/reports"
            element={
              <Layout currentPage="reports">
                <Reports />
              </Layout>
            }
          />
          <Route
            path="/settings"
            element={
              <Layout currentPage="settings">
                <Settings />
              </Layout>
            }
          />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </POSProvider>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

createRoot(document.getElementById("root")!).render(<App />);
