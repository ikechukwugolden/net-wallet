import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface CryptoPrice {
  usd: number;
  ngn: number;
  change24h: number;
}

export function useCryptoPrices(tokens: string[] = ['ETH', 'BTC', 'USDT', 'BNB']) {
  return useQuery({
    queryKey: ['crypto-prices', tokens],
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke('crypto-prices', {
        body: { tokens },
      });
      if (error) throw error;
      return data as Record<string, CryptoPrice>;
    },
    refetchInterval: 30000, // Refresh every 30s
    staleTime: 15000,
  });
}
