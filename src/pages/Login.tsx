import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Mail, KeyRound } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const Login = () => {
  const navigate = useNavigate();
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) return;
    setLoading(true);
    const { error } = await signIn(email, password);
    setLoading(false);
    if (error) {
      if (error.message.includes('Invalid login')) {
        toast.error("Invalid email or password");
      } else {
        toast.error(error.message);
      }
    } else {
      navigate("/dashboard");
    }
  };

  const handleForgotPassword = async () => {
    if (!forgotEmail.includes('@')) {
      toast.error("Enter a valid email address");
      return;
    }
    setForgotLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(forgotEmail, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setForgotLoading(false);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Password reset link sent! Check your email.");
      setShowForgot(false);
    }
  };

  if (showForgot) {
    return (
      <div className="flex min-h-screen flex-col bg-background px-6 py-6">
        <div className="pointer-events-none fixed inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-primary/15 blur-[120px]" />
        </div>

        <Button variant="ghost" size="icon" onClick={() => setShowForgot(false)} className="relative z-10 self-start text-muted-foreground">
          <ArrowLeft className="h-5 w-5" />
        </Button>

        <div className="relative z-10 flex flex-1 flex-col items-center justify-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-sm">
            <div className="mb-8 flex h-14 w-14 items-center justify-center rounded-2xl bg-warning/10">
              <KeyRound className="h-7 w-7 text-warning" />
            </div>
            <h1 className="mb-2 font-display text-2xl font-bold text-foreground">Forgot Password</h1>
            <p className="mb-8 text-muted-foreground">Enter your email and we'll send you a reset link.</p>

            <Input
              type="email"
              placeholder="Email address"
              value={forgotEmail}
              onChange={e => setForgotEmail(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleForgotPassword()}
              className="mb-4 h-12 rounded-xl bg-secondary border-border text-foreground placeholder:text-muted-foreground"
            />
            <Button
              onClick={handleForgotPassword}
              className="w-full gradient-primary h-12 rounded-xl text-base font-semibold text-primary-foreground"
              disabled={!forgotEmail.includes('@') || forgotLoading}
            >
              {forgotLoading ? (
                <span className="flex items-center gap-2">
                  <div className="h-4 w-4 rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground animate-spin" />
                  Sending…
                </span>
              ) : 'Send Reset Link'}
            </Button>
            <p className="text-sm text-muted-foreground mt-4 text-center">
              Remember your password? <button onClick={() => setShowForgot(false)} className="text-primary font-medium">Back to login</button>
            </p>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background px-6 py-6">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-primary/15 blur-[120px]" />
      </div>

      <Button variant="ghost" size="icon" onClick={() => navigate("/")} className="relative z-10 self-start text-muted-foreground">
        <ArrowLeft className="h-5 w-5" />
      </Button>

      <div className="relative z-10 flex flex-1 flex-col items-center justify-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-sm">
          <div className="mb-8 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
            <Mail className="h-7 w-7 text-primary" />
          </div>
          <h1 className="mb-2 font-display text-2xl font-bold text-foreground">Welcome Back</h1>
          <p className="mb-8 text-muted-foreground">Sign in to access your wallet.</p>
          
          <Input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={e => setEmail(e.target.value)}
            className="mb-3 h-12 rounded-xl bg-secondary border-border text-foreground placeholder:text-muted-foreground"
          />
          <Input
            type="password"
            placeholder="Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleLogin()}
            className="mb-2 h-12 rounded-xl bg-secondary border-border text-foreground placeholder:text-muted-foreground"
          />
          <div className="text-right mb-4">
            <button onClick={() => { setShowForgot(true); setForgotEmail(email); }} className="text-xs text-primary font-medium hover:underline">
              Forgot password?
            </button>
          </div>
          <Button
            onClick={handleLogin}
            className="w-full gradient-primary h-12 rounded-xl text-base font-semibold text-primary-foreground"
            disabled={!email || !password || loading}
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <div className="h-4 w-4 rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground animate-spin" />
                Signing in…
              </span>
            ) : 'Sign In'}
          </Button>
          <p className="text-sm text-muted-foreground mt-4 text-center">
            Don't have an account? <button onClick={() => navigate("/signup")} className="text-primary font-medium">Sign up</button>
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;
