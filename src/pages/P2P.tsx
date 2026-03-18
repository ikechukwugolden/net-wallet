import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, ArrowRightLeft, Clock, CheckCircle, AlertCircle } from "lucide-react";
import BottomNav from "@/components/BottomNav";
import { toast } from "sonner";

type OrderType = 'buy' | 'sell';
type OrderStatus = 'open' | 'matched' | 'completed';

interface P2POrder {
  id: string;
  type: OrderType;
  amount: number;
  rate: number;
  crypto: string;
  status: OrderStatus;
  createdAt: Date;
}

const CRYPTO_OPTIONS = ['USDT', 'USDC', 'ETH', 'BNB'];
const DEMO_RATE = 1650; // NGN per USDT

const P2P = () => {
  const navigate = useNavigate();
  const [tab, setTab] = useState<OrderType>('buy');
  const [amount, setAmount] = useState('');
  const [selectedCrypto, setSelectedCrypto] = useState('USDT');
  const [orders, setOrders] = useState<P2POrder[]>([]);

  const ngnAmount = parseFloat(amount || '0') * DEMO_RATE;
  const cryptoAmount = parseFloat(amount || '0');

  const handleCreateOrder = () => {
    if (!parseFloat(amount)) return;
    
    const order: P2POrder = {
      id: Math.random().toString(36).slice(2, 10),
      type: tab,
      amount: cryptoAmount,
      rate: DEMO_RATE,
      crypto: selectedCrypto,
      status: 'open',
      createdAt: new Date(),
    };
    setOrders(prev => [order, ...prev]);
    toast.success(`${tab === 'buy' ? 'Buy' : 'Sell'} order created for ${cryptoAmount} ${selectedCrypto}`);
    setAmount('');
  };

  const statusIcon = (status: OrderStatus) => {
    if (status === 'open') return <Clock className="h-3.5 w-3.5 text-warning" />;
    if (status === 'matched') return <ArrowRightLeft className="h-3.5 w-3.5 text-primary" />;
    return <CheckCircle className="h-3.5 w-3.5 text-success" />;
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="relative z-10 px-6 pt-6">
        <div className="flex items-center gap-3 mb-6">
          <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")} className="text-muted-foreground">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="font-display text-xl font-bold text-foreground">P2P Trading</h1>
        </div>

        {/* Buy/Sell tabs */}
        <div className="flex gap-2 mb-6">
          {(['buy', 'sell'] as OrderType[]).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 py-3 rounded-xl text-sm font-semibold transition-colors ${
                tab === t
                  ? t === 'buy' ? 'bg-success text-success-foreground' : 'bg-destructive text-destructive-foreground'
                  : 'bg-secondary/50 text-muted-foreground'
              }`}
            >
              {t === 'buy' ? 'Buy Crypto' : 'Sell Crypto'}
            </button>
          ))}
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          {/* Crypto selector */}
          <div className="glass-card rounded-2xl p-5 space-y-3">
            <p className="text-sm text-muted-foreground">Select Crypto</p>
            <div className="flex gap-2">
              {CRYPTO_OPTIONS.map(c => (
                <button
                  key={c}
                  onClick={() => setSelectedCrypto(c)}
                  className={`px-4 py-2 rounded-xl text-xs font-medium transition-colors ${
                    selectedCrypto === c
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-secondary/50 text-muted-foreground hover:bg-secondary'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* Amount input */}
          <div className="glass-card rounded-2xl p-5 space-y-3">
            <p className="text-sm text-muted-foreground">
              {tab === 'buy' ? 'Amount to buy' : 'Amount to sell'} ({selectedCrypto})
            </p>
            <Input
              type="number"
              placeholder="0.00"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              className="bg-transparent border-none text-2xl font-display font-bold text-foreground placeholder:text-muted-foreground/30 p-0 h-auto focus-visible:ring-0"
            />
            {parseFloat(amount || '0') > 0 && (
              <p className="text-sm text-muted-foreground">
                ≈ ₦{ngnAmount.toLocaleString()} at ₦{DEMO_RATE.toLocaleString()}/{selectedCrypto}
              </p>
            )}
          </div>

          {/* Rate info */}
          <div className="glass-card rounded-2xl p-4">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Market Rate</span>
              <span className="text-foreground font-medium">₦{DEMO_RATE.toLocaleString()} / {selectedCrypto}</span>
            </div>
          </div>

          <Button
            onClick={handleCreateOrder}
            disabled={!parseFloat(amount || '0')}
            className={`w-full h-14 rounded-2xl text-base font-semibold shadow-lg transition-shadow ${
              tab === 'buy'
                ? 'bg-success text-success-foreground hover:bg-success/90 shadow-success/20'
                : 'bg-destructive text-destructive-foreground hover:bg-destructive/90 shadow-destructive/20'
            }`}
          >
            {tab === 'buy' ? `Buy ${selectedCrypto}` : `Sell ${selectedCrypto}`}
          </Button>

          {/* Orders list */}
          {orders.length > 0 && (
            <div className="glass-card rounded-2xl p-5 space-y-3">
              <p className="text-sm font-medium text-foreground">Your Orders</p>
              <div className="space-y-2">
                {orders.map(order => (
                  <div key={order.id} className="flex items-center justify-between p-3 rounded-xl bg-secondary/30">
                    <div className="flex items-center gap-3">
                      {statusIcon(order.status)}
                      <div>
                        <span className={`text-xs font-semibold ${order.type === 'buy' ? 'text-success' : 'text-destructive'}`}>
                          {order.type.toUpperCase()}
                        </span>
                        <p className="text-sm font-medium text-foreground">
                          {order.amount} {order.crypto}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">₦{(order.amount * order.rate).toLocaleString()}</p>
                      <p className="text-[10px] text-muted-foreground capitalize">{order.status}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Info */}
          <div className="flex items-start gap-2 px-1">
            <AlertCircle className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
            <p className="text-xs text-muted-foreground leading-relaxed">
              P2P trading matches buyers and sellers directly. Always verify payment before releasing crypto. 
              Transactions are protected by NexWallet escrow system.
            </p>
          </div>
        </motion.div>
      </div>
      <BottomNav />
    </div>
  );
};

export default P2P;
