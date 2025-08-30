
import React from 'react';
import { Card } from '@/components/ui/card';

interface Chain {
  id: string;
  name: string;
  icon: string;
}

interface ChainSelectorProps {
  chains: Chain[];
  selected: Chain;
  onSelect: (chain: Chain) => void;
  disabled?: string[];
}

export const ChainSelector: React.FC<ChainSelectorProps> = ({
  chains,
  selected,
  onSelect,
  disabled = []
}) => {
  const [isOpen, setIsOpen] = React.useState(false);

  return (
    <div className="relative">
      <Card
        className="glass-card p-4 cursor-pointer hover:border-primary/50 transition-all duration-200"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="text-2xl">{selected.icon}</div>
            <div>
              <p className="font-semibold text-foreground">{selected.name}</p>
              <p className="text-sm text-muted-foreground capitalize">
                {selected.id}
              </p>
            </div>
          </div>
          <div className="text-muted-foreground">
            {isOpen ? '▲' : '▼'}
          </div>
        </div>
      </Card>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 z-50">
          <Card className="glass-card border border-border shadow-lg">
            {chains.map((chain) => (
              <div
                key={chain.id}
                className={`p-4 cursor-pointer transition-all duration-200 first:rounded-t-xl last:rounded-b-xl ${
                  disabled.includes(chain.id)
                    ? 'opacity-50 cursor-not-allowed'
                    : 'hover:bg-muted/50'
                } ${selected.id === chain.id ? 'bg-primary/10' : ''}`}
                onClick={() => {
                  if (!disabled.includes(chain.id)) {
                    onSelect(chain);
                    setIsOpen(false);
                  }
                }}
              >
                <div className="flex items-center space-x-3">
                  <div className="text-2xl">{chain.icon}</div>
                  <div>
                    <p className="font-semibold text-foreground">{chain.name}</p>
                    <p className="text-sm text-muted-foreground capitalize">
                      {chain.id}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </Card>
        </div>
      )}
    </div>
  );
};
