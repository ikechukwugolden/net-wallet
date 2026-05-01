import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Scan, AlertTriangle } from "lucide-react";
import ConfirmModal from "@/components/ConfirmModal";
import BottomNav from "@/components/BottomNav";
import { toast } from "sonner";
import { useWallet } from "@/contexts/WalletContext";
import { useAuth } from "@/contexts/AuthContext";
import { useEmailVerified } from "@/hooks/useEmailVerification";
import EmailVerificationGate from "@/components/EmailVerificationGate";
import { SUPPORTED_NETWORKS, getChainKind } from "@/lib/networks";
import { buildAndSignTransaction, sendSignedTransaction, estimateGasForTier, type GasTier } from "@/lib/blockchain";
import { sendBtc, isValidBtcAddress } from "@/lib/bitcoin";
import { FEE_PERCENTAGE, OWNER_WALLET, isValidAddress } from "@/lib/wallet";
import { supabase } from "@/integrations/supabase/client";
import UnlockScreen from "@/components/UnlockScreen";
import { hasStoredWallet } from "@/lib/wallet";

const Send = () => {
  const navigate = useNavigate();
  const { wallet, address, selectedNetwork, isLocked, refreshBalances, balances, activeAccount } = useWallet();
  const { user } = useAuth();
  const [toAddress, setToAddress] = useState('');
  const [amount, setAmount] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);
  const [sending, setSending] = useState(false);
  const [gasTier, setGasTier] = useState<GasTier>('medium');
  const [gasEstimate, setGasEstimate] = useState<string>('~$2.00');

  const { isVerified } = useEmailVerified();

  if (!isVerified) return <EmailVerificationGate action="send crypto" />;
  if (isLocked && (hasStoredWallet() || (activeAccount?.chainType === 'evm'))) return <UnlockScreen />;

  const network = SUPPORTED_NETWORKS.find(n => n.id === selectedNetwork);
  const chainKind = getChainKind(selectedNetwork);
  const currentBalance = parseFloat(balances[selectedNetwork] || '0');

  const validateRecipient = (addr: string) =>
    chainKind === 'btc' ? isValidBtcAddress(addr) : isValidAddress(addr);
  const addressError = toAddress && !validateRecipient(toAddress) ? 'Invalid wallet address' : '';

  const handleReview = async () => {
    if (!address) return;
    if (!validateRecipient(toAddress)) {
      toast.error('Please enter a valid wallet address');
      return;
    }
    if (parseFloat(amount) > currentBalance) {
      toast.error('Insufficient balance');
      return;
    }
    if (chainKind === 'btc') {
      setGasEstimate('Network fee included');
    } else {
      try {
        const gas = await estimateGasForTier(selectedNetwork, address, toAddress, gasTier);
        setGasEstimate(`~${parseFloat(gas.gasCostEth).toFixed(6)} ${network?.symbol}`);
      } catch {
        setGasEstimate('Unable to estimate');
      }
    }
    setShowConfirm(true);
  };

  const handleSend = async () => {
    if (!network || !user || !activeAccount) return;
    setSending(true);
    try {
      let txHash: string;
      if (chainKind === 'btc') {
        txHash = await sendBtc({
          wifPrivateKey: activeAccount.privateKey,
          fromAddress: activeAccount.address,
          toAddress,
          amountBtc: amount,
        });
      } else {
        if (!wallet) throw new Error('Wallet locked');
        const signedTx = await buildAndSignTransaction(
          wallet.privateKey,
          selectedNetwork,
          toAddress,
          amount,
          network.chainId,
          gasTier,
        );
        txHash = await sendSignedTransaction(selectedNetwork, signedTx);
      }

      await supabase.functions.invoke('record-transaction', {
        body: {
          wallet_address: activeAccount.address,
          type: 'send',
          amount: parseFloat(amount),
          token: network.symbol,
          network: selectedNetwork,
          to_address: toAddress,
          from_address: activeAccount.address,
          tx_hash: txHash,
          status: 'completed',
          fee_amount: parseFloat(amount) * FEE_PERCENTAGE,
        },
      });

      // Log earnings via server-side edge function (EVM only)
      if (chainKind === 'evm') {
        await supabase.functions.invoke('record-earning', {
          body: {
            amount: parseFloat(amount) * FEE_PERCENTAGE,
            token: network.symbol,
            source: 'transaction_fee',
            tx_hash: txHash,
          },
        });
      }

      const explorer = network.explorerUrl
        ? `${network.explorerUrl}/tx/${txHash}`
        : null;
      toast.success(`Sent ${amount} ${network.symbol}`, {
        description: `Tx ${txHash.slice(0, 10)}…${txHash.slice(-6)}`,
        action: explorer
          ? { label: 'View', onClick: () => window.open(explorer, '_blank', 'noopener,noreferrer') }
          : undefined,
        duration: 8000,
      });
      setShowConfirm(false);
      setAmount('');
      setToAddress('');
      refreshBalances();
    } catch (err: any) {
      toast.error(err.message || 'Transaction failed');
    }
    setSending(false);
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <motion.div animate={{ opacity: [0.05, 0.12, 0.05] }} transition={{ duration: 4, repeat: Infinity }} className="absolute -top-40 -right-20 h-80 w-80 rounded-full bg-primary/10 blur-[120px]" />
      </div>

      <div className="relative z-10 px-6 pt-6">
        <div className="flex items-center gap-3 mb-6">
          <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")} className="text-muted-foreground">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="font-display text-xl font-bold text-foreground">Send {network?.symbol}</h1>
        </div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-start gap-3 rounded-2xl bg-warning/5 border border-warning/20 p-3 mb-4">
          <AlertTriangle className="h-4 w-4 text-warning shrink-0 mt-0.5" />
          <p className="text-xs text-warning/80">Always double-check the recipient address. Transactions cannot be reversed.</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-2xl p-5 mb-4">
          <p className="text-sm text-muted-foreground mb-3">Network: {network?.name}</p>
          <p className="text-xs text-muted-foreground">Balance: {currentBalance.toFixed(6)} {network?.symbol}</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="glass-card rounded-2xl p-5 mb-4">
          <p className="text-sm text-muted-foreground mb-3">Recipient Address</p>
          <div className="flex items-center gap-2">
            <Input
              placeholder="0x..."
              value={toAddress}
              onChange={e => setToAddress(e.target.value)}
              className={`border-none bg-secondary/50 text-foreground placeholder:text-muted-foreground/40 rounded-xl h-12 font-mono text-xs ${addressError ? 'ring-2 ring-destructive/50' : ''}`}
            />
            <button className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-secondary/50 hover:bg-secondary/80 transition-colors">
              <Scan className="h-5 w-5 text-muted-foreground" />
            </button>
          </div>
          {addressError && <p className="text-xs text-destructive mt-2">{addressError}</p>}
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card rounded-2xl p-5 mb-4">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm text-muted-foreground">Amount</p>
            <button onClick={() => setAmount(String(currentBalance))} className="text-xs font-medium text-primary px-2.5 py-1 rounded-full bg-primary/10 hover:bg-primary/20 transition-colors">MAX</button>
          </div>
          <Input
            type="number"
            placeholder="0.00"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            className="border-none bg-transparent text-3xl font-display font-bold text-foreground placeholder:text-muted-foreground/30 p-0 h-auto focus-visible:ring-0 mb-1"
          />
          <p className="text-xs text-muted-foreground">Fee: {FEE_PERCENTAGE * 100}% service fee applies</p>
        </motion.div>

        {chainKind === 'evm' && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="glass-card rounded-2xl p-5 mb-4">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm text-muted-foreground">Network Fee Speed</p>
              <span className="text-[10px] text-muted-foreground/60 uppercase tracking-wide">{gasTier}</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(['low', 'medium', 'high'] as GasTier[]).map(tier => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setGasTier(tier)}
                  className={`rounded-xl py-2.5 text-xs font-medium transition-all capitalize ${
                    gasTier === tier
                      ? 'gradient-primary text-primary-foreground shadow-md shadow-primary/20'
                      : 'bg-secondary/50 text-muted-foreground hover:bg-secondary/80'
                  }`}
                >
                  {tier === 'low' ? 'Slow' : tier === 'high' ? 'Fast' : 'Standard'}
                </button>
              ))}
            </div>
            <p className="text-[10px] text-muted-foreground/60 mt-2">
              {gasTier === 'low' && 'Lowest cost, may take several minutes.'}
              {gasTier === 'medium' && 'Recommended balance of cost and speed.'}
              {gasTier === 'high' && 'Priority confirmation, higher gas cost.'}
            </p>
          </motion.div>
        )}

        <Button
          className="w-full gradient-primary h-14 rounded-2xl text-base font-semibold text-primary-foreground shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-shadow"
          disabled={!toAddress || !amount || parseFloat(amount) <= 0 || !!addressError}
          onClick={handleReview}
        >
          Review Transaction
        </Button>
      </div>

      <ConfirmModal
        open={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleSend}
        title="Confirm Transaction"
        warning="Please verify the recipient address. This action cannot be undone."
        details={[
          { label: 'Network', value: network?.name || '' },
          { label: 'To', value: toAddress.length > 12 ? `${toAddress.slice(0, 6)}...${toAddress.slice(-4)}` : toAddress },
          { label: 'Amount', value: `${amount} ${network?.symbol}` },
          { label: 'Gas Fee', value: gasEstimate },
          { label: 'Service Fee', value: `${(parseFloat(amount || '0') * FEE_PERCENTAGE).toFixed(6)} ${network?.symbol}` },
        ]}
        type="send"
      />

      <BottomNav />
    </div>
  );
};

export default Send;
