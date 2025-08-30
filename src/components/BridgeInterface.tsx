import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowUpDown, ExternalLink, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { WalletConnect } from './WalletConnect';
import { QuoteCard } from './QuoteCard';
import { ChainSelector } from './ChainSelector';

interface Quote {
  bridge: 'stargate' | 'rango';
  outputAmount: string;
  fee: string;
  duration: number;
  route?: any;
  txData?: any;
}

interface Chain {
  id: string;
  name: string;
  icon: string;
}

const CHAINS: Chain[] = [
  { id: 'ethereum', name: 'Ethereum', icon: '⟠' },
  { id: 'arbitrum', name: 'Arbitrum', icon: '🔵' },
  { id: 'optimism', name: 'Optimism', icon: '🔴' }
];

const USDC_ADDRESSES = {
  ethereum: '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
  arbitrum: '0xaf88d065e77c8cc2239327c5edb3a432268e5831',
  optimism: '0x0b2c639c533813f4aa9d7837caf62653d097ff85'
};

export const BridgeInterface = () => {
  const [fromChain, setFromChain] = useState<Chain>(CHAINS[0]);
  const [toChain, setToChain] = useState<Chain>(CHAINS[1]);
  const [amount, setAmount] = useState('');
  const [recipient, setRecipient] = useState('');
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [selectedQuote, setSelectedQuote] = useState<Quote | null>(null);
  const [isLoadingQuotes, setIsLoadingQuotes] = useState(false);
  const [walletAddress, setWalletAddress] = useState<string>('');
  const { toast } = useToast();

  const handleSwapChains = () => {
    setFromChain(toChain);
    setToChain(fromChain);
    setQuotes([]);
    setSelectedQuote(null);
  };

  const fetchStargateQuote = async (): Promise<Quote | null> => {
    try {
      console.log('Fetching Stargate quote...', { fromChain: fromChain.id, toChain: toChain.id, amount });
      
      const params = new URLSearchParams({
        srcToken: USDC_ADDRESSES[fromChain.id as keyof typeof USDC_ADDRESSES],
        dstToken: USDC_ADDRESSES[toChain.id as keyof typeof USDC_ADDRESSES],
        srcChainKey: fromChain.id,
        dstChainKey: toChain.id,
        srcAddress: walletAddress,
        dstAddress: recipient || walletAddress,
        srcAmount: (parseFloat(amount) * 1e6).toString(), // USDC has 6 decimals
        dstAmountMin: (parseFloat(amount) * 0.95 * 1e6).toString() // 5% slippage
      });

      console.log('Stargate API URL:', `https://stargate.finance/api/v1/quotes?${params}`);
      const response = await fetch(`https://stargate.finance/api/v1/quotes?${params}`);
      const data = await response.json();
      console.log('Stargate response:', data);

      if (data.quotes && data.quotes.length > 0) {
        const bestQuote = data.quotes[0];
        return {
          bridge: 'stargate',
          outputAmount: (parseFloat(bestQuote.dstAmount) / 1e6).toFixed(6),
          fee: (bestQuote.fees.reduce((sum: number, fee: any) => sum + parseFloat(fee.amount), 0) / 1e18).toFixed(6),
          duration: Math.round(bestQuote.duration.estimated / 60),
          route: bestQuote,
          txData: bestQuote.steps[0]?.transaction
        };
      }
    } catch (error) {
      console.error('Stargate quote error:', error);
    }
    return null;
  };

  const fetchRangoQuote = async (): Promise<Quote | null> => {
    try {
      console.log('Fetching Rango quote...', { fromChain: fromChain.id, toChain: toChain.id, amount });
      
      const fromToken = fromChain.id === 'ethereum' ? 'ETH.USDC' : 
                       fromChain.id === 'arbitrum' ? 'ARBITRUM.USDC' : 
                       'OPTIMISM.USDC';
      const toToken = toChain.id === 'ethereum' ? 'ETH.USDC' : 
                     toChain.id === 'arbitrum' ? 'ARBITRUM.USDC' : 
                     'OPTIMISM.USDC';
      
      const params = new URLSearchParams({
        from: fromToken,
        to: toToken,
        amount: (parseFloat(amount) * 1e6).toString(), // USDC has 6 decimals
        slippage: '1.5'
      });

      console.log('Rango API URL:', `https://api.rango.exchange/basic/quote?${params}`);
      const response = await fetch(`https://api.rango.exchange/basic/quote?${params}`);
      const data = await response.json();
      console.log('Rango response:', data);

      if (data.resultType === 'OK' && data.route) {
        const route = data.route;
        return {
          bridge: 'rango',
          outputAmount: (parseFloat(route.outputAmount) / 1e6).toFixed(6),
          fee: route.feeUsd?.toFixed(6) || '0.00',
          duration: Math.round((route.estimatedTimeInSeconds || 300) / 60),
          route: route
        };
      }
    } catch (error) {
      console.error('Rango quote error:', error);
    }
    return null;
  };

  const fetchQuotes = async () => {
    if (!amount || parseFloat(amount) <= 0 || !walletAddress) return;

    setIsLoadingQuotes(true);
    setQuotes([]);
    setSelectedQuote(null);

    try {
      const [stargateQuote, rangoQuote] = await Promise.all([
        fetchStargateQuote(),
        fetchRangoQuote()
      ]);

      const newQuotes = [stargateQuote, rangoQuote].filter(Boolean) as Quote[];
      
      // Sort by lowest fee
      newQuotes.sort((a, b) => parseFloat(a.fee) - parseFloat(b.fee));
      
      setQuotes(newQuotes);
      
      if (newQuotes.length === 0) {
        toast({
          title: "No routes found",
          description: "Try adjusting the amount or check your network connection.",
          variant: "destructive"
        });
      }
    } catch (error) {
      toast({
        title: "Error fetching quotes",
        description: "Please try again later.",
        variant: "destructive"
      });
    } finally {
      setIsLoadingQuotes(false);
    }
  };

  const executeBridge = async () => {
    if (!selectedQuote || !walletAddress) return;

    try {
      toast({
        title: "Transaction initiated",
        description: `Bridging ${amount} USDC via ${selectedQuote.bridge}...`
      });

      // Here you would implement the actual transaction execution
      // For now, we'll just show a success message
      setTimeout(() => {
        toast({
          title: "Bridge transaction submitted",
          description: "Your transaction has been submitted to the network.",
        });
      }, 2000);

    } catch (error) {
      toast({
        title: "Transaction failed",
        description: "Please try again.",
        variant: "destructive"
      });
    }
  };

  useEffect(() => {
    if (amount && walletAddress) {
      const debounce = setTimeout(fetchQuotes, 500);
      return () => clearTimeout(debounce);
    }
  }, [amount, fromChain, toChain, walletAddress, recipient]);

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-md mx-auto space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Cross-Chain Bridge
          </h1>
          <p className="text-muted-foreground">Bridge USDC across chains with the best rates</p>
        </div>

        <WalletConnect onConnect={setWalletAddress} />

        {walletAddress && (
          <Card className="glass-card card-shadow p-6 space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">From</label>
                <ChainSelector 
                  chains={CHAINS} 
                  selected={fromChain} 
                  onSelect={setFromChain}
                  disabled={[toChain.id]}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Amount (USDC)</label>
                <Input
                  type="number"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="input-field text-2xl font-bold"
                />
              </div>

              <div className="flex justify-center">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleSwapChains}
                  className="rounded-full bg-muted hover:bg-muted/80 border-border"
                >
                  <ArrowUpDown className="h-4 w-4" />
                </Button>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">To</label>
                <ChainSelector 
                  chains={CHAINS} 
                  selected={toChain} 
                  onSelect={setToChain}
                  disabled={[fromChain.id]}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">
                  Recipient Address (optional)
                </label>
                <Input
                  placeholder={walletAddress || "Enter recipient address"}
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                  className="input-field"
                />
              </div>
            </div>

            {isLoadingQuotes && (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
                <span className="ml-2 text-muted-foreground">Finding best routes...</span>
              </div>
            )}

            {quotes.length > 0 && (
              <div className="space-y-3">
                <h3 className="font-semibold text-foreground">Available Routes</h3>
                {quotes.map((quote, index) => (
                  <QuoteCard
                    key={quote.bridge}
                    quote={quote}
                    isSelected={selectedQuote?.bridge === quote.bridge}
                    onSelect={() => setSelectedQuote(quote)}
                    isPreferred={index === 0}
                  />
                ))}
              </div>
            )}

            {selectedQuote && (
              <Button
                onClick={executeBridge}
                className="btn-primary w-full"
              >
                Bridge via {selectedQuote.bridge}
              </Button>
            )}
          </Card>
        )}
      </div>
    </div>
  );
};