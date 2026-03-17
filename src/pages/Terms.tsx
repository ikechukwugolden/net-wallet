import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

const Terms = () => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-background px-6 py-6">
      <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="text-muted-foreground mb-6">
        <ArrowLeft className="h-5 w-5" />
      </Button>
      <h1 className="font-display text-3xl font-bold text-foreground mb-6">Terms of Service</h1>
      <div className="prose prose-invert max-w-none space-y-4 text-muted-foreground text-sm leading-relaxed">
        <p><strong className="text-foreground">Last updated:</strong> March 2026</p>
        <h2 className="text-foreground text-lg font-semibold">1. Acceptance</h2>
        <p>By using NexWallet, you agree to these terms. NexWallet is a self-custody wallet — you are solely responsible for your funds and private keys.</p>
        <h2 className="text-foreground text-lg font-semibold">2. Self-Custody</h2>
        <p>NexWallet does not have access to your private keys or funds. If you lose your recovery phrase, we cannot recover your wallet. You bear full responsibility.</p>
        <h2 className="text-foreground text-lg font-semibold">3. Fees</h2>
        <p>NexWallet charges a 0.5% service fee on transactions and swaps. Network gas fees are separate and determined by the blockchain.</p>
        <h2 className="text-foreground text-lg font-semibold">4. Risks</h2>
        <p>Cryptocurrency is volatile and carries inherent risks. NexWallet is not responsible for any financial losses from market fluctuations, failed transactions, or user error.</p>
        <h2 className="text-foreground text-lg font-semibold">5. Prohibited Use</h2>
        <p>You may not use NexWallet for illegal activities, money laundering, or any purpose that violates applicable laws.</p>
        <h2 className="text-foreground text-lg font-semibold">6. Liability</h2>
        <p>NexWallet is provided "as is" without warranty. We are not liable for any damages arising from your use of the service.</p>
      </div>
    </div>
  );
};

export default Terms;
