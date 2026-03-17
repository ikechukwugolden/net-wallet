import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Mail, Lock } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

const Signup = () => {
  const navigate = useNavigate();
  const { signUp } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignup = async () => {
    if (password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    if (password !== confirmPassword) {
      toast.error("Passwords don't match");
      return;
    }
    setLoading(true);
    const { error } = await signUp(email, password);
    setLoading(false);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Account created! Check your email to verify.");
      navigate("/seed-phrase");
    }
  };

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
          <h1 className="mb-2 font-display text-2xl font-bold text-foreground">Create Account</h1>
          <p className="mb-8 text-muted-foreground">Sign up to create your crypto wallet.</p>
          
          <Input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={e => setEmail(e.target.value)}
            className="mb-3 h-12 rounded-xl bg-secondary border-border text-foreground placeholder:text-muted-foreground"
          />
          <Input
            type="password"
            placeholder="Password (min 6 characters)"
            value={password}
            onChange={e => setPassword(e.target.value)}
            className="mb-3 h-12 rounded-xl bg-secondary border-border text-foreground placeholder:text-muted-foreground"
          />
          <Input
            type="password"
            placeholder="Confirm password"
            value={confirmPassword}
            onChange={e => setConfirmPassword(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSignup()}
            className="mb-4 h-12 rounded-xl bg-secondary border-border text-foreground placeholder:text-muted-foreground"
          />
          <Button
            onClick={handleSignup}
            className="w-full gradient-primary h-12 rounded-xl text-base font-semibold text-primary-foreground"
            disabled={!email.includes('@') || !password || loading}
          >
            {loading ? 'Creating...' : 'Create Account'}
          </Button>
          <p className="text-sm text-muted-foreground mt-4 text-center">
            Already have an account? <button onClick={() => navigate("/login")} className="text-primary font-medium">Log in</button>
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default Signup;
