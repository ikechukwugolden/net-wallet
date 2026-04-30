import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { WalletProvider } from "@/contexts/WalletContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import Welcome from "./pages/Welcome";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import SeedPhrase from "./pages/SeedPhrase";
import SetPassword from "./pages/SetPassword";
import ImportWallet from "./pages/ImportWallet";
import Dashboard from "./pages/Dashboard";
import Buy from "./pages/Buy";
import Send from "./pages/Send";
import Receive from "./pages/Receive";
import Swap from "./pages/Swap";
import History from "./pages/History";
import Settings from "./pages/Settings";
import Earnings from "./pages/Earnings";
import TokenImport from "./pages/TokenImport";
import CryptoCard from "./pages/CryptoCard";
import P2P from "./pages/P2P";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import About from "./pages/About";
import Risk from "./pages/Risk";
import ResetPassword from "./pages/ResetPassword";
import NotFound from "./pages/NotFound";
import AiAssistant from "./components/AiAssistant";
import InstallBanner from "./components/InstallBanner";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <WalletProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Welcome />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/login" element={<Login />} />
              <Route path="/seed-phrase" element={<SeedPhrase />} />
              <Route path="/set-password" element={<SetPassword />} />
              <Route path="/import-wallet" element={<ImportWallet />} />
              <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
              <Route path="/buy" element={<ProtectedRoute><Buy /></ProtectedRoute>} />
              <Route path="/send" element={<ProtectedRoute><Send /></ProtectedRoute>} />
              <Route path="/receive" element={<ProtectedRoute><Receive /></ProtectedRoute>} />
              <Route path="/swap" element={<ProtectedRoute><Swap /></ProtectedRoute>} />
              <Route path="/history" element={<ProtectedRoute><History /></ProtectedRoute>} />
              <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
              <Route path="/earnings" element={<ProtectedRoute><Earnings /></ProtectedRoute>} />
              <Route path="/token-import" element={<ProtectedRoute><TokenImport /></ProtectedRoute>} />
              <Route path="/crypto-card" element={<ProtectedRoute><CryptoCard /></ProtectedRoute>} />
              <Route path="/p2p" element={<ProtectedRoute><P2P /></ProtectedRoute>} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="/about" element={<About />} />
              <Route path="/risk" element={<Risk />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
            <AiAssistant />
            <InstallBanner />
          </BrowserRouter>
        </TooltipProvider>
      </WalletProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
