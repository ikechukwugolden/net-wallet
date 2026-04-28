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
        <p><strong className="text-foreground">Last updated:</strong> April 2026</p>

        <h2 className="text-foreground text-lg font-semibold">1. Acceptance</h2>
        <p>By using NetWallet, you agree to these terms. NetWallet is a non-custodial wallet interface — you alone are responsible for your funds, recovery phrase, and private keys.</p>

        <h2 className="text-foreground text-lg font-semibold">2. User Responsibility</h2>
        <p>You are solely responsible for safeguarding your wallet credentials. NetWallet does not store your funds, private keys, or recovery phrases and cannot recover them if lost.</p>

        <h2 className="text-foreground text-lg font-semibold">3. No Financial or Investment Advice</h2>
        <p>NetWallet does not provide financial, investment, tax, or legal advice. Any information shown is for informational purposes only.</p>

        <h2 className="text-foreground text-lg font-semibold">4. Fees</h2>
        <p>NetWallet may charge a small service fee on certain transactions. Network gas fees are separate and determined by the underlying blockchain.</p>

        <h2 className="text-foreground text-lg font-semibold">5. Risks</h2>
        <p>Cryptocurrency is volatile and carries inherent risks. NetWallet is not responsible for losses from market fluctuations, failed transactions, smart-contract risks, or user error.</p>

        <h2 className="text-foreground text-lg font-semibold">6. Prohibited Use</h2>
        <p>You may not use NetWallet for illegal activities, money laundering, or any purpose that violates applicable laws.</p>

        <h2 className="text-foreground text-lg font-semibold">7. Limitation of Liability</h2>
        <p>NetWallet is provided "as is" without warranty of any kind. To the fullest extent permitted by law, NetWallet and its operators are not liable for any direct, indirect, incidental, or consequential damages arising from your use of the service.</p>

        <h2 className="text-foreground text-lg font-semibold">8. Disclaimer</h2>
        <p>NetWallet is a technology platform and does not provide financial, investment, or custodial services.</p>

        <p className="pt-4 text-xs">© NetWallet. All rights reserved.</p>
      </div>
    </div>
  );
};

export default Terms;
