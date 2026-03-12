export interface Token {
  symbol: string;
  name: string;
  chain: string;
  balance: number;
  usdValue: number;
  change24h: number;
  icon: string;
  color: string;
}

export interface Transaction {
  id: string;
  type: 'sent' | 'received' | 'swapped' | 'bought';
  token: string;
  amount: number;
  usdValue: number;
  date: string;
  status: 'completed' | 'pending' | 'failed';
  chain: string;
  address?: string;
  toToken?: string;
}

export interface Network {
  id: string;
  name: string;
  symbol: string;
  rpcUrl: string;
  chainId: number;
  explorerUrl: string;
  isCustom?: boolean;
}

export const TOKENS: Token[] = [
  { symbol: 'ETH', name: 'Ethereum', chain: 'Ethereum', balance: 2.4521, usdValue: 8542.33, change24h: 3.24, icon: '⟠', color: '230 60% 60%' },
  { symbol: 'BNB', name: 'BNB', chain: 'BSC', balance: 12.335, usdValue: 4102.66, change24h: -1.12, icon: '◆', color: '45 100% 50%' },
  { symbol: 'MATIC', name: 'Polygon', chain: 'Polygon', balance: 3420.5, usdValue: 2735.40, change24h: 5.67, icon: '⬡', color: '265 80% 60%' },
  { symbol: 'USDT', name: 'Tether', chain: 'Ethereum', balance: 5200.00, usdValue: 5200.00, change24h: 0.01, icon: '₮', color: '160 70% 45%' },
  { symbol: 'BTC', name: 'Bitcoin', chain: 'Bitcoin', balance: 0.0854, usdValue: 7321.92, change24h: 2.15, icon: '₿', color: '30 100% 50%' },
  { symbol: 'AVAX', name: 'Avalanche', chain: 'Avalanche', balance: 45.2, usdValue: 1582.00, change24h: -2.34, icon: '▲', color: '0 72% 51%' },
  { symbol: 'SOL', name: 'Solana', chain: 'Solana', balance: 18.75, usdValue: 3187.50, change24h: 7.89, icon: '◎', color: '265 100% 65%' },
];

export const TRANSACTIONS: Transaction[] = [
  { id: '1', type: 'received', token: 'ETH', amount: 0.5, usdValue: 1742.50, date: '2026-03-12', status: 'completed', chain: 'Ethereum', address: '0x1a2b...3c4d' },
  { id: '2', type: 'sent', token: 'USDT', amount: 500, usdValue: 500, date: '2026-03-11', status: 'completed', chain: 'Ethereum', address: '0x5e6f...7a8b' },
  { id: '3', type: 'swapped', token: 'ETH', amount: 0.3, usdValue: 1045.50, date: '2026-03-11', status: 'completed', chain: 'Ethereum', toToken: 'USDT' },
  { id: '4', type: 'bought', token: 'BNB', amount: 2.5, usdValue: 832.50, date: '2026-03-10', status: 'completed', chain: 'BSC' },
  { id: '5', type: 'sent', token: 'MATIC', amount: 200, usdValue: 160, date: '2026-03-10', status: 'pending', chain: 'Polygon', address: '0x9c0d...1e2f' },
  { id: '6', type: 'received', token: 'BTC', amount: 0.012, usdValue: 1029.60, date: '2026-03-09', status: 'completed', chain: 'Bitcoin', address: 'bc1q...xyz' },
  { id: '7', type: 'swapped', token: 'BNB', amount: 1.0, usdValue: 333.00, date: '2026-03-08', status: 'completed', chain: 'BSC', toToken: 'USDT' },
  { id: '8', type: 'bought', token: 'SOL', amount: 5.0, usdValue: 850.00, date: '2026-03-07', status: 'failed', chain: 'Solana' },
];

export const NETWORKS: Network[] = [
  { id: 'eth', name: 'Ethereum', symbol: 'ETH', rpcUrl: 'https://mainnet.infura.io', chainId: 1, explorerUrl: 'https://etherscan.io' },
  { id: 'bsc', name: 'BNB Smart Chain', symbol: 'BNB', rpcUrl: 'https://bsc-dataseed.binance.org', chainId: 56, explorerUrl: 'https://bscscan.com' },
  { id: 'polygon', name: 'Polygon', symbol: 'MATIC', rpcUrl: 'https://polygon-rpc.com', chainId: 137, explorerUrl: 'https://polygonscan.com' },
  { id: 'avalanche', name: 'Avalanche', symbol: 'AVAX', rpcUrl: 'https://api.avax.network', chainId: 43114, explorerUrl: 'https://snowtrace.io' },
  { id: 'solana', name: 'Solana', symbol: 'SOL', rpcUrl: 'https://api.mainnet-beta.solana.com', chainId: 0, explorerUrl: 'https://solscan.io' },
];

export const SEED_PHRASE = [
  'abandon', 'ability', 'able', 'about', 'above', 'absent',
  'absorb', 'abstract', 'absurd', 'abuse', 'access', 'accident'
];

export const MOCK_WALLET_ADDRESS = '0x7F2c8B1d9E4a3C5f6A8b0D1e2F3a4B5c6D7e8F9a';

export const TOTAL_PORTFOLIO_VALUE = TOKENS.reduce((sum, t) => sum + t.usdValue, 0);

export const PORTFOLIO_CHANGE_24H = (() => {
  const weighted = TOKENS.reduce((sum, t) => sum + (t.change24h * t.usdValue), 0);
  return weighted / TOTAL_PORTFOLIO_VALUE;
})();
