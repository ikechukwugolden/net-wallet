import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft, AlertTriangle } from "lucide-react";

const Risk = () => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-background px-6 py-6">
      <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="text-muted-foreground mb-6">
        <ArrowLeft className="h-5 w-5" />
      </Button>

      <div className="flex items-center gap-3 mb-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-warning/10">
          <AlertTriangle className="h-5 w-5 text-warning" />
        </div>
        <h1 className="font-display text-3xl font-bold text-foreground">Risk Disclosure</h1>
      </div>

      <div className="prose prose-invert max-w-none space-y-4 text-muted-foreground text-sm leading-relaxed">
        <p><strong className="text-foreground">Last updated:</strong> April 2026</p>

        <p>
          NetWallet is a non-custodial wallet interface. Before using it, please read and
          acknowledge the following risks. Using cryptocurrency carries real and material
          risk of permanent loss.
        </p>

        <h2 className="text-foreground text-lg font-semibold">1. You control your keys</h2>
        <p>
          NetWallet does not store your private keys, recovery phrase, or funds. If you
          lose your recovery phrase, your funds cannot be recovered by anyone — including us.
        </p>

        <h2 className="text-foreground text-lg font-semibold">2. Irreversible transactions</h2>
        <p>
          Blockchain transactions are final. We cannot reverse, cancel, or refund a sent
          transaction. Always verify the recipient address and amount before confirming.
        </p>

        <h2 className="text-foreground text-lg font-semibold">3. Market and asset volatility</h2>
        <p>
          Crypto-asset prices can move sharply and unpredictably. You may lose all of the
          value you put into any digital asset. Past performance does not predict future results.
        </p>

        <h2 className="text-foreground text-lg font-semibold">4. Smart-contract and protocol risk</h2>
        <p>
          Tokens, swaps, and on-chain protocols are written in code that may contain bugs,
          vulnerabilities, or governance failures. Interacting with them can result in loss.
        </p>

        <h2 className="text-foreground text-lg font-semibold">5. Phishing and social engineering</h2>
        <p>
          NetWallet will <strong className="text-foreground">never</strong> ask for your full
          recovery phrase, password, or private key. Anyone who does is attempting to steal
          your funds.
        </p>

        <h2 className="text-foreground text-lg font-semibold">6. Network and third-party risk</h2>
        <p>
          NetWallet relies on public blockchain networks and third-party data providers
          (RPC endpoints, price feeds, payment processors). Outages or incorrect data can
          delay or affect transactions. We are not liable for third-party failures.
        </p>

        <h2 className="text-foreground text-lg font-semibold">7. Regulatory risk</h2>
        <p>
          Cryptocurrency regulation varies by jurisdiction and can change. You are
          responsible for complying with the laws and tax obligations that apply to you.
        </p>

        <h2 className="text-foreground text-lg font-semibold">8. No advice</h2>
        <p>
          Nothing in NetWallet, including the AI assistant, constitutes financial,
          investment, legal, or tax advice. You make all decisions about your funds.
        </p>

        <p className="text-xs text-muted-foreground/70 pt-4">
          By continuing to use NetWallet, you confirm that you have read and accepted these
          risks.
        </p>
      </div>
    </div>
  );
};

export default Risk;
