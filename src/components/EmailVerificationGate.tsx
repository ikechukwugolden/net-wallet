import { motion } from 'framer-motion';
import { ShieldAlert, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { useEmailVerified } from '@/hooks/useEmailVerification';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useState } from 'react';

interface Props {
  children?: React.ReactNode;
  action?: string;
}

const EmailVerificationGate = ({ children, action = 'use this feature' }: Props) => {
  const { isVerified, email } = useEmailVerified();
  const navigate = useNavigate();
  const [resending, setResending] = useState(false);

  if (isVerified) return <>{children}</>;

  const handleResend = async () => {
    setResending(true);
    try {
      const { error } = await supabase.auth.resend({ type: 'signup', email });
      if (error) throw error;
      toast.success('Verification email sent! Check your inbox.');
    } catch {
      toast.error('Failed to resend verification email');
    }
    setResending(false);
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card rounded-3xl p-8 max-w-md w-full text-center space-y-6"
      >
        <div className="flex justify-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-warning/10">
            <ShieldAlert className="h-8 w-8 text-warning" />
          </div>
        </div>
        <h2 className="text-xl font-display font-bold text-foreground">Email Verification Required</h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          You need to verify your email address before you can {action}. 
          Check your inbox for a verification link.
        </p>
        <div className="flex items-center gap-2 justify-center text-xs text-muted-foreground">
          <Mail className="h-3.5 w-3.5" />
          <span>{email}</span>
        </div>
        <div className="space-y-3">
          <Button
            onClick={handleResend}
            disabled={resending}
            className="w-full gradient-primary h-12 rounded-xl text-primary-foreground font-semibold"
          >
            {resending ? 'Sending...' : 'Resend Verification Email'}
          </Button>
          <Button
            variant="ghost"
            onClick={() => navigate('/dashboard')}
            className="w-full text-muted-foreground"
          >
            Back to Dashboard
          </Button>
        </div>
      </motion.div>
    </div>
  );
};

export default EmailVerificationGate;
