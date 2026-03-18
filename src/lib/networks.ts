export interface NetworkConfig {
  id: string;
  name: string;
  symbol: string;
  chainId: number;
  explorerUrl: string;
  isTestnet: boolean;
  decimals: number;
  tokens: { symbol: string; name: string; address?: string; decimals: number }[];
}

export const SUPPORTED_NETWORKS: NetworkConfig[] = [
  {
    id: 'ethereum',
    name: 'Ethereum',
    symbol: 'ETH',
    chainId: 1,
    explorerUrl: 'https://etherscan.io',
    isTestnet: false,
    decimals: 18,
    tokens: [
      { symbol: 'ETH', name: 'Ethereum', decimals: 18 },
      { symbol: 'USDT', name: 'Tether', address: '0xdAC17F958D2ee523a2206206994597C13D831ec7', decimals: 6 },
      { symbol: 'USDC', name: 'USD Coin', address: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48', decimals: 6 },
    ],
  },
  {
    id: 'sepolia',
    name: 'Sepolia Testnet',
    symbol: 'SepoliaETH',
    chainId: 11155111,
    explorerUrl: 'https://sepolia.etherscan.io',
    isTestnet: true,
    decimals: 18,
    tokens: [
      { symbol: 'SepoliaETH', name: 'Sepolia ETH', decimals: 18 },
    ],
  },
  {
    id: 'bsc',
    name: 'BNB Smart Chain',
    symbol: 'BNB',
    chainId: 56,
    explorerUrl: 'https://bscscan.com',
    isTestnet: false,
    decimals: 18,
    tokens: [
      { symbol: 'BNB', name: 'BNB', decimals: 18 },
      { symbol: 'USDT', name: 'Tether', address: '0x55d398326f99059fF775485246999027B3197955', decimals: 18 },
    ],
  },
  {
    id: 'polygon',
    name: 'Polygon',
    symbol: 'MATIC',
    chainId: 137,
    explorerUrl: 'https://polygonscan.com',
    isTestnet: false,
    decimals: 18,
    tokens: [
      { symbol: 'MATIC', name: 'Polygon', decimals: 18 },
      { symbol: 'USDT', name: 'Tether', address: '0xc2132D05D31c914a87C6611C10748AEb04B58e8F', decimals: 6 },
    ],
  },
];

export const getNetworkById = (id: string) => SUPPORTED_NETWORKS.find(n => n.id === id);
export const getNetworkByChainId = (chainId: number) => SUPPORTED_NETWORKS.find(n => n.chainId === chainId);
