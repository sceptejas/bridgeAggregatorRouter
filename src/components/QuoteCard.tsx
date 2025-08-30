
import React from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock, DollarSign, Star } from 'lucide-react';

interface Quote {
  bridge: 'stargate' | 'rango';
  outputAmount: string;
  fee: string;
  duration: number;
  route?: any;
  txData?: any;
}

interface QuoteCardProps {
  quote: Quote;
  isSelected: boolean;
  onSelect: () => void;
  isPreferred: boolean;
}

export const QuoteCard: React.FC<QuoteCardProps> = ({
  quote,
  isSelected,
  onSelect,
  isPreferred
}) => {
  const getBridgeIcon = (bridge: string) => {
    switch (bridge) {
      case 'stargate':
        return '⭐';
      case 'rango':
        return '🌈';
      default:
        return '🌉';
    }
  };

  const getBridgeName = (bridge: string) => {
    switch (bridge) {
      case 'stargate':
        return 'Stargate';
      case 'rango':
        return 'Rango';
      default:
        return bridge;
    }
  };

  return (
    <Card
      className={`bridge-card cursor-pointer transition-all duration-200 ${
        isSelected ? 'selected ring-2 ring-primary' : 'hover:border-primary/50'
      }`}
      onClick={onSelect}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-3">
          <div className="text-2xl">{getBridgeIcon(quote.bridge)}</div>
          <div>
            <div className="flex items-center space-x-2">
              <h4 className="font-semibold text-foreground">
                {getBridgeName(quote.bridge)}
              </h4>
              {isPreferred && (
                <Badge className="bg-primary/20 text-primary border-primary/30 text-xs">
                  <Star className="h-3 w-3 mr-1" />
                  Best Rate
                </Badge>
              )}
            </div>
          </div>
        </div>
        <div className="text-right">
          <p className="font-bold text-foreground text-lg">
            {quote.outputAmount} USDC
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 text-sm">
        <div className="flex items-center space-x-2 text-muted-foreground">
          <DollarSign className="h-4 w-4" />
          <span>Fee: ${quote.fee}</span>
        </div>
        <div className="flex items-center space-x-2 text-muted-foreground">
          <Clock className="h-4 w-4" />
          <span>~{quote.duration} min</span>
        </div>
      </div>

      {isSelected && (
        <div className="mt-3 pt-3 border-t border-border">
          <p className="text-xs text-muted-foreground">
            Click "Bridge" to execute this transaction
          </p>
        </div>
      )}
    </Card>
  );
};
