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
        <p><strong className="text-foreground">Last updated:</strong> April 2026</p>

        <h2 className="text-foreground text-lg font-semibold">1. Minimal Data Collection</h2>
        <p>NetWallet collects only the minimum data necessary to operate: an email address for authentication. We do not collect, store, or have access to your private keys, recovery phrases, or wallet passwords.</p>

        <h2 className="text-foreground text-lg font-semibold">2. No Sensitive Financial Data</h2>
        <p>We do not store sensitive financial data such as bank account numbers, card details, or wallet credentials. Payment processing, when used, is handled by regulated third-party providers.</p>

        <h2 className="text-foreground text-lg font-semibold">3. Local Key Storage</h2>
        <p>Your private keys are encrypted with AES-256-GCM and stored exclusively on your device. They never leave your browser.</p>

        <h2 className="text-foreground text-lg font-semibold">4. No Data Selling</h2>
        <p>We do not sell, rent, or share your personal data with third parties for marketing purposes.</p>

        <h2 className="text-foreground text-lg font-semibold">5. Blockchain Transparency</h2>
        <p>Blockchain transactions are inherently public on their respective networks. NetWallet does not control this visibility.</p>

        <h2 className="text-foreground text-lg font-semibold">6. Contact</h2>
        <p>For privacy questions, contact <a href="mailto:privacy@netwallet.app" className="text-primary">privacy@netwallet.app</a>.</p>

        <p className="pt-4 text-xs">© NetWallet. All rights reserved.</p>
      </div>
    </div>
  );
};

export default Privacy;
