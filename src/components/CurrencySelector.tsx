import React, { useState, useRef, useEffect } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import { SUPPORTED_CURRENCIES } from '../utils/currency';
import { CurrencyCode } from '../types';
import { ChevronDown, Check, Globe } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface CurrencySelectorProps {
  compact?: boolean;
}

export const CurrencySelector: React.FC<CurrencySelectorProps> = ({ compact = false }) => {
  const { currency, setCurrency } = useMarketplace();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentConfig = SUPPORTED_CURRENCIES[currency] || SUPPORTED_CURRENCIES.USD;

  // Close on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative inline-block text-left" ref={dropdownRef} id="currency-selector-container">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-1.5 rounded-full border transition-all duration-200 focus:outline-none ${
          compact
            ? 'px-2.5 py-1 text-xs bg-zinc-900/50 hover:bg-zinc-800 border-zinc-700/60 text-zinc-200'
            : 'px-3 py-1.5 text-xs font-semibold bg-zinc-900/80 hover:bg-zinc-800 border-zinc-700/80 text-zinc-100 hover:border-zinc-500 shadow-xs'
        }`}
        id="currency-selector-button"
        aria-label="Select display currency"
        aria-expanded={isOpen}
      >
        <span className="text-sm leading-none">{currentConfig.flag}</span>
        <span className="font-mono font-bold tracking-tight text-amber-400">{currentConfig.code}</span>
        <span className="text-zinc-400 text-[11px] font-medium hidden sm:inline">({currentConfig.symbol.trim()})</span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-zinc-400 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-amber-400' : ''
          }`}
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.96 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 mt-2 w-64 rounded-2xl bg-zinc-900 border border-zinc-800/90 shadow-2xl z-50 overflow-hidden ring-1 ring-black/40 backdrop-blur-xl"
            id="currency-dropdown-menu"
          >
            <div className="px-3.5 py-2.5 bg-zinc-950/70 border-b border-zinc-800/80 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Globe className="w-3.5 h-3.5 text-amber-400" />
                <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-300">
                  Display Currency
                </span>
              </div>
              <span className="text-[10px] text-zinc-500 font-mono">10 Currencies</span>
            </div>

            <div className="max-h-72 overflow-y-auto py-1.5 scrollbar-thin">
              {Object.values(SUPPORTED_CURRENCIES).map((item) => {
                const isSelected = item.code === currency;
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => {
                      setCurrency(item.code as CurrencyCode);
                      setIsOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3.5 py-2 text-left text-xs transition-colors group ${
                      isSelected
                        ? 'bg-amber-500/10 text-amber-300 font-semibold'
                        : 'text-zinc-300 hover:bg-zinc-800/60 hover:text-white'
                    }`}
                    id={`select-currency-${item.code}`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-base">{item.flag}</span>
                      <div className="flex flex-col">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold tracking-tight text-white group-hover:text-amber-300">
                            {item.code}
                          </span>
                          <span className="text-[11px] font-mono text-zinc-400">({item.symbol.trim()})</span>
                        </div>
                        <span className="text-[10px] text-zinc-400 truncate">{item.name}</span>
                      </div>
                    </div>

                    {isSelected && (
                      <div className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3 stroke-[2.5]" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="px-3.5 py-2 bg-zinc-950/80 border-t border-zinc-800/80 text-[10px] text-zinc-400 flex items-center justify-between">
              <span>Dynamic auto-conversion</span>
              <span className="text-amber-400/90 font-medium">Real-time</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
