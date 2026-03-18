import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Home, ArrowLeftRight, CreditCard, Clock, Settings } from "lucide-react";

const NAV_ITEMS = [
  { icon: Home, label: 'Home', path: '/dashboard' },
  { icon: ArrowLeftRight, label: 'Swap', path: '/swap' },
  { icon: CreditCard, label: 'Buy', path: '/buy' },
  { icon: Clock, label: 'History', path: '/history' },
  { icon: Settings, label: 'Settings', path: '/settings' },
];

const BottomNav = () => {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 glass-card-strong border-t border-border/30">
      <div className="mx-auto flex max-w-2xl items-center justify-around px-3 py-2 md:py-3 lg:py-4 pb-[calc(0.5rem+env(safe-area-inset-bottom,0px))] md:pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))]">
        {NAV_ITEMS.map(item => {
          const isActive = location.pathname === item.path;
          return (
            <motion.button
              key={item.path}
              whileTap={{ scale: 0.9 }}
              onClick={() => navigate(item.path)}
              className={`relative flex flex-col items-center gap-1 rounded-xl px-3 md:px-5 lg:px-6 py-1.5 md:py-2 transition-colors ${
                isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute -top-2 left-1/2 -translate-x-1/2 h-0.5 w-6 md:w-8 rounded-full gradient-primary"
                  transition={{ type: "spring", stiffness: 300, damping: 25 }}
                />
              )}
              <item.icon className="h-5 w-5 md:h-6 md:w-6" />
              <span className="text-[10px] md:text-xs font-medium">{item.label}</span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};

export default BottomNav;
