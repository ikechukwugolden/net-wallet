import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Copy, Check, Share2 } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import BottomNav from "@/components/BottomNav";
import { toast } from "sonner";
import { useWallet } from "@/contexts/WalletContext";
import { SUPPORTED_NETWORKS } from "@/lib/networks";

const Receive = () => {
  const navigate = useNavigate();
  const { address, selectedNetwork } = useWallet();
  const [copied, setCopied] = useState(false);

  const network = SUPPORTED_NETWORKS.find(n => n.id === selectedNetwork);

  const handleCopy = () => {
    if (!address) return;
    navigator.clipboard.writeText(address);
    setCopied(true);
    toast.success("Address copied!");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <motion.div animate={{ opacity: [0.05, 0.15, 0.05] }} transition={{ duration: 4, repeat: Infinity }} className="absolute -top-40 left-1/2 h-80 w-80 rounded-full bg-success/10 blur-[120px]" />
      </div>

      <div className="relative z-10 px-6 pt-6">
        <div className="flex items-center gap-3 mb-6">
          <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")} className="text-muted-foreground">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="font-display text-xl font-bold text-foreground">Receive</h1>
        </div>

        <div className="glass-card rounded-2xl p-4 mb-4">
          <p className="text-sm text-muted-foreground">Network: <span className="text-foreground font-medium">{network?.name}</span></p>
        </div>

        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="glass-card gradient-border rounded-3xl p-6 flex flex-col items-center mb-6">
          <p className="text-sm text-muted-foreground mb-4">Send <span className="text-foreground font-medium">{network?.symbol}</span> to this address</p>
          <div className="rounded-2xl bg-foreground p-4 mb-4 shadow-2xl">
            <QRCodeSVG value={address || ''} size={180} bgColor="hsl(220, 20%, 95%)" fgColor="hsl(230, 25%, 7%)" />
          </div>
          <div className="w-full glass-card rounded-xl p-3 flex items-center gap-2">
            <p className="flex-1 truncate text-xs font-mono text-muted-foreground">{address}</p>
            <button onClick={handleCopy} className="shrink-0 flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 hover:bg-primary/20 transition-colors">
              {copied ? <Check className="h-4 w-4 text-success" /> : <Copy className="h-4 w-4 text-primary" />}
            </button>
          </div>
        </motion.div>

        <div className="flex gap-3">
          <Button onClick={handleCopy} variant="outline" className="flex-1 border-border text-foreground rounded-xl h-12">
            <Copy className="mr-2 h-4 w-4" /> Copy Address
          </Button>
          <Button variant="outline" className="flex-1 border-border text-foreground rounded-xl h-12">
            <Share2 className="mr-2 h-4 w-4" /> Share
          </Button>
        </div>
      </div>

      <BottomNav />
    </div>
  );
};

export default Receive;
