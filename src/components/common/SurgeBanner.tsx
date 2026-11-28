import React, { useState } from 'react';
import { useSystem } from '../../context/SystemContext';
import { Flame, Activity, ChevronRight, Sliders, X, Zap } from 'lucide-react';

export const SurgeBanner: React.FC<{ onOpenArchitecture?: () => void }> = ({ onOpenArchitecture }) => {
  const { surgeActive, surgeRate, setSurgeRate, toggleSurge } = useSystem();
  const [showConfig, setShowConfig] = useState<boolean>(false);

  if (!surgeActive) return null;

  return (
    <>
      <div className="bg-gradient-to-r from-amber-500 via-orange-600 to-rose-600 text-white px-4 py-2.5 shadow-md relative overflow-hidden transition-all duration-300">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs md:text-sm font-medium">
          <div className="flex items-center gap-2">
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-yellow-200 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-yellow-300"></span>
            </span>
            <div className="flex items-center gap-1.5 font-bold tracking-wide uppercase text-yellow-200">
              <Flame className="w-4 h-4 fill-yellow-300 text-yellow-300" />
              Peak Dining Surge ({surgeRate.toFixed(2)}x)
            </div>
            <span className="hidden md:inline text-orange-100">|</span>
            <span className="text-orange-50 text-xs">
              Demand-driven surge pricing is dynamic across metropolitan zones. Eureka balancing peak load.
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setShowConfig(!showConfig)}
              className="inline-flex items-center gap-1.5 bg-black/20 hover:bg-black/30 border border-white/20 px-2.5 py-1 rounded-full text-xs font-semibold backdrop-blur-sm transition"
              title="Adjust Surge Multiplier & Presets"
            >
              <Sliders className="w-3.5 h-3.5 text-yellow-200" />
              <span>Adjust Rate ({surgeRate.toFixed(2)}x)</span>
            </button>

            {onOpenArchitecture && (
              <button
                onClick={onOpenArchitecture}
                className="hidden sm:inline-flex items-center gap-1 bg-white/20 hover:bg-white/30 px-2.5 py-1 rounded-full text-xs font-semibold backdrop-blur-sm transition"
              >
                <Activity className="w-3.5 h-3.5" />
                <span>Inspect Eureka Load</span>
                <ChevronRight className="w-3 h-3" />
              </button>
            )}

            <button
              onClick={toggleSurge}
              className="text-xs bg-black/30 hover:bg-black/40 px-2.5 py-1 rounded-full transition text-orange-100 underline decoration-orange-300"
            >
              Disable
            </button>
          </div>
        </div>
      </div>

      {/* Surge Presets Modal / Popover */}
      {showConfig && (
        <div className="bg-slate-900 border-b border-slate-800 text-white px-4 py-3 shadow-xl animate-in slide-in-from-top-2 duration-200">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4 text-xs">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-400" />
              <span className="font-bold">Peak Dining Rush Presets:</span>
              <div className="flex flex-wrap items-center gap-2">
                {[
                  { label: 'Lunch Rush (1.35x)', rate: 1.35 },
                  { label: 'Dinner Peak (1.65x)', rate: 1.65 },
                  { label: 'Storm Surge (2.0x)', rate: 2.0 },
                  { label: 'Super Surge (2.5x)', rate: 2.5 }
                ].map(p => (
                  <button
                    key={p.rate}
                    onClick={() => setSurgeRate(p.rate)}
                    className={`px-2.5 py-1 rounded-lg font-bold transition ${
                      Math.abs(surgeRate - p.rate) < 0.05
                        ? 'bg-orange-600 text-white shadow-xs'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-slate-400 font-mono">Custom Multiplier:</span>
              <input
                type="range"
                min="1.0"
                max="2.5"
                step="0.05"
                value={surgeRate}
                onChange={e => setSurgeRate(parseFloat(e.target.value))}
                className="w-32 accent-orange-500 cursor-pointer"
              />
              <span className="font-bold font-mono text-amber-400 w-12">
                {surgeRate.toFixed(2)}x
              </span>
              <button
                onClick={() => setShowConfig(false)}
                className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
