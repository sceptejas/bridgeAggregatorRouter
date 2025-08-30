
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Wallet, Check } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface WalletConnectProps {
  onConnect: (address: string) => void;
}

export const WalletConnect: React.FC<WalletConnectProps> = ({ onConnect }) => {
  const [isConnecting, setIsConnecting] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [address, setAddress] = useState('');
  const { toast } = useToast();

  const connectWallet = async () => {
    if (typeof window.ethereum === 'undefined') {
      toast({
        title: "MetaMask not found",
        description: "Please install MetaMask to connect your wallet.",
        variant: "destructive"
      });
      return;
    }

    setIsConnecting(true);

    try {
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts'
      });

      if (accounts.length > 0) {
        const userAddress = accounts[0];
        setAddress(userAddress);
        setIsConnected(true);
        onConnect(userAddress);
        
        toast({
          title: "Wallet connected",
          description: `Connected to ${userAddress.slice(0, 6)}...${userAddress.slice(-4)}`,
        });
      }
    } catch (error: any) {
      toast({
        title: "Connection failed",
        description: error.message || "Failed to connect wallet",
        variant: "destructive"
      });
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnectWallet = () => {
    setIsConnected(false);
    setAddress('');
    onConnect('');
    toast({
      title: "Wallet disconnected",
      description: "Your wallet has been disconnected.",
    });
  };

  if (isConnected) {
    return (
      <Card className="glass-card p-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
            <Check className="h-4 w-4 text-primary" />
          </div>
          <div>
            <p className="font-medium text-foreground">Wallet Connected</p>
            <p className="text-sm text-muted-foreground">
              {address.slice(0, 6)}...{address.slice(-4)}
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={disconnectWallet}
          className="btn-secondary"
        >
          Disconnect
        </Button>
      </Card>
    );
  }

  return (
    <Card className="glass-card p-6 text-center space-y-4">
      <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto">
        <Wallet className="h-8 w-8 text-primary" />
      </div>
      <div>
        <h3 className="font-semibold text-foreground mb-2">Connect Your Wallet</h3>
        <p className="text-sm text-muted-foreground mb-4">
          Connect your wallet to start bridging tokens across chains
        </p>
      </div>
      <Button
        onClick={connectWallet}
        disabled={isConnecting}
        className="btn-primary w-full"
      >
        {isConnecting ? "Connecting..." : "Connect Wallet"}
      </Button>
    </Card>
  );
};

// Add window.ethereum type declaration
declare global {
  interface Window {
    ethereum?: any;
  }
}
