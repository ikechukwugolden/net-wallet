import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

const Privacy = () => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-background px-6 py-6">
      <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="text-muted-foreground mb-6">
        <ArrowLeft className="h-5 w-5" />
      </Button>
      <h1 className="font-display text-3xl font-bold text-foreground mb-6">Privacy Policy</h1>
      <div className="prose prose-invert max-w-none space-y-4 text-muted-foreground text-sm leading-relaxed">
        <p><strong className="text-foreground">Last updated:</strong> March 2026</p>
        <h2 className="text-foreground text-lg font-semibold">1. Information We Collect</h2>
        <p>NexWallet collects only the minimal information necessary: your email address for authentication and non-sensitive transaction metadata for analytics. We <strong className="text-foreground">never</strong> collect, store, or have access to your private keys, recovery phrases, or wallet passwords.</p>
        <h2 className="text-foreground text-lg font-semibold">2. Data Storage</h2>
        <p>Your private keys are encrypted using AES-256-GCM and stored exclusively on your device's local storage. Transaction logs and account data are stored securely in our cloud database with row-level security.</p>
        <h2 className="text-foreground text-lg font-semibold">3. Data Sharing</h2>
        <p>We do not sell or share your personal data with third parties. Blockchain transactions are inherently public and visible on their respective networks.</p>
        <h2 className="text-foreground text-lg font-semibold">4. Security</h2>
        <p>We implement industry-standard encryption, secure authentication, and follow best practices for protecting your data. However, you are solely responsible for safeguarding your recovery phrase and wallet password.</p>
        <h2 className="text-foreground text-lg font-semibold">5. Contact</h2>
        <p>For questions about this privacy policy, contact us at privacy@nexwallet.app.</p>
      </div>
    </div>
  );
};

export default Privacy;
