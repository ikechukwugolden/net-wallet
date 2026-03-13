import { motion } from "framer-motion";

interface TokenIconProps {
  symbol: string;
  color: string;
  size?: 'sm' | 'md' | 'lg';
  animate?: boolean;
}

const ICONS: Record<string, { letter: string; gradient: string }> = {
  BTC: { letter: '₿', gradient: 'from-[hsl(30,100%,50%)] to-[hsl(40,100%,60%)]' },
  ETH: { letter: 'Ξ', gradient: 'from-[hsl(230,60%,55%)] to-[hsl(230,60%,70%)]' },
  BNB: { letter: '◆', gradient: 'from-[hsl(45,100%,50%)] to-[hsl(35,100%,60%)]' },
  MATIC: { letter: '⬡', gradient: 'from-[hsl(265,80%,55%)] to-[hsl(280,80%,65%)]' },
  USDT: { letter: '₮', gradient: 'from-[hsl(160,70%,40%)] to-[hsl(142,71%,50%)]' },
  AVAX: { letter: '▲', gradient: 'from-[hsl(0,72%,48%)] to-[hsl(10,80%,55%)]' },
  SOL: { letter: '◎', gradient: 'from-[hsl(265,100%,60%)] to-[hsl(190,100%,50%)]' },
};

const sizes = {
  sm: 'h-8 w-8 text-sm',
  md: 'h-10 w-10 text-lg',
  lg: 'h-14 w-14 text-2xl',
};

const TokenIcon = ({ symbol, color, size = 'md', animate = false }: TokenIconProps) => {
  const iconData = ICONS[symbol];
  const sizeClass = sizes[size];

  const inner = (
    <div
      className={`${sizeClass} token-icon rounded-full bg-gradient-to-br ${iconData?.gradient || ''} shadow-lg`}
      style={!iconData ? { background: `linear-gradient(135deg, hsl(${color} / 0.8), hsl(${color}))` } : {}}
    >
      <span className="drop-shadow-md text-primary-foreground">
        {iconData?.letter || symbol.charAt(0)}
      </span>
    </div>
  );

  if (animate) {
    return (
      <motion.div whileHover={{ scale: 1.1, rotate: 5 }} transition={{ type: "spring", stiffness: 300 }}>
        {inner}
      </motion.div>
    );
  }

  return inner;
};

export default TokenIcon;
