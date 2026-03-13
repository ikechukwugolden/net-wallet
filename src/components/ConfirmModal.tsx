import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ShieldCheck, AlertTriangle, X } from "lucide-react";

interface ConfirmModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  details: { label: string; value: string }[];
  type?: 'send' | 'swap' | 'buy';
  warning?: string;
}

const ConfirmModal = ({ open, onClose, onConfirm, title, details, type = 'send', warning }: ConfirmModalProps) => {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, y: 100, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 100, scale: 0.95 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="fixed bottom-0 left-0 right-0 z-50 mx-auto max-w-md"
          >
            <div className="glass-card-strong rounded-t-3xl p-6 pb-8">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-display text-lg font-bold text-foreground">{title}</h3>
                <button onClick={onClose} className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary/50">
                  <X className="h-4 w-4 text-muted-foreground" />
                </button>
              </div>

              <div className="space-y-3 mb-6">
                {details.map((d, i) => (
                  <div key={i} className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">{d.label}</span>
                    <span className="font-medium text-foreground">{d.value}</span>
                  </div>
                ))}
              </div>

              {warning && (
                <div className="flex items-start gap-3 rounded-xl bg-warning/10 p-3 mb-6">
                  <AlertTriangle className="h-4 w-4 text-warning shrink-0 mt-0.5" />
                  <p className="text-xs text-warning">{warning}</p>
                </div>
              )}

              <div className="flex items-center gap-2 rounded-xl bg-success/5 border border-success/20 p-3 mb-6">
                <ShieldCheck className="h-4 w-4 text-success shrink-0" />
                <p className="text-xs text-success">This transaction is verified and secure</p>
              </div>

              <div className="flex gap-3">
                <Button variant="outline" onClick={onClose} className="flex-1 h-12 rounded-xl border-border text-foreground">
                  Cancel
                </Button>
                <Button onClick={onConfirm} className="flex-1 h-12 rounded-xl gradient-primary text-primary-foreground font-semibold">
                  Confirm
                </Button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default ConfirmModal;
