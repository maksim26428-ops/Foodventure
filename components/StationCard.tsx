import React from 'react';
import { Station } from '../types';
import { ChefHat, TrendingUp, Clock, Lock } from 'lucide-react';

interface StationCardProps {
  station: Station;
  canAffordLevelUp: boolean;
  onLevelUp: (id: string) => void;
  onCook: (id: string) => void;
}

const formatNumber = (num: number) => {
  if (num >= 1000000000) return (num / 1000000000).toFixed(2) + 'B';
  if (num >= 1000000) return (num / 1000000).toFixed(2) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'k';
  return Math.floor(num).toString();
};

// Reduced scaling factor from 1.07 to 1.05 for cheaper upgrades
const getUpgradeCost = (baseCost: number, level: number) => {
  return Math.floor(baseCost * Math.pow(1.05, level));
};

const StationCard: React.FC<StationCardProps> = ({ station, canAffordLevelUp, onLevelUp, onCook }) => {
  const currentCost = getUpgradeCost(station.baseCost, station.level);
  const currentRevenue = station.baseRevenue * station.level * station.revenueMultiplier;
  const currentDuration = station.durationMs / station.speedMultiplier;

  if (!station.unlocked) {
    return (
      <div className="bg-gray-50 border-4 border-gray-200 border-dashed rounded-xl p-4 flex flex-col items-center justify-center text-center gap-3 relative transition-all hover:bg-gray-100">
         <div className="flex items-center gap-3 opacity-50 mb-1">
            <span className="text-5xl grayscale filter">{station.emoji}</span>
            <div className="text-left">
               <h3 className="font-bold text-gray-400 text-xl">{station.name}</h3>
               <p className="text-xs text-gray-400 font-medium">Locked Station</p>
            </div>
         </div>
         
         <button 
           onClick={() => onLevelUp(station.id)}
           disabled={!canAffordLevelUp}
           className={`w-full py-3 rounded-xl font-bold text-lg shadow-sm flex items-center justify-center gap-2 transition-all active:scale-[0.98]
             ${canAffordLevelUp 
               ? 'bg-green-500 hover:bg-green-600 text-white shadow-green-200 border-b-4 border-green-700 animate-pulse' 
               : 'bg-gray-300 text-gray-500 cursor-not-allowed border-b-4 border-gray-400'}
           `}
         >
            {canAffordLevelUp ? 'UNLOCK' : 'LOCKED'}
            <span className="bg-black/20 px-2 py-0.5 rounded text-sm font-mono flex items-center">
               ${formatNumber(station.baseCost)}
            </span>
         </button>
      </div>
    );
  }

  return (
    <div className="bg-white border-b-4 border-gray-200 rounded-xl p-4 relative overflow-hidden shadow-sm transition-transform active:scale-[0.99]">
      {/* Automated Badge */}
      {station.automated && (
        <div className="absolute top-2 right-2 bg-yellow-100 text-yellow-700 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
          <ChefHat className="w-3 h-3" /> AUTO
        </div>
      )}

      <div className="flex items-center gap-4 mb-3">
        {/* Station Icon / Click Area */}
        <button 
          onClick={() => onCook(station.id)}
          disabled={station.automated || station.isCooking}
          className={`w-16 h-16 rounded-xl flex items-center justify-center text-4xl shadow-sm transition-all
            ${station.automated ? 'bg-gray-100 cursor-default' : 'bg-orange-100 hover:bg-orange-200 active:translate-y-1 cursor-pointer'}
          `}
        >
          {station.emoji}
        </button>

        {/* Info */}
        <div className="flex-1">
          <div className="flex justify-between items-start">
            <h3 className="font-bold text-gray-800 text-lg">{station.name}</h3>
            <span className="text-xs font-bold bg-gray-100 text-gray-500 px-2 py-1 rounded">
              Lvl {station.level}
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs text-gray-500 mt-1">
            <div className="flex items-center gap-1">
              <TrendingUp className="w-3 h-3 text-green-500" />
              <span className="font-bold text-green-600">${formatNumber(currentRevenue)}</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              <span>{(currentDuration / 1000).toFixed(1)}s</span>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="relative h-6 bg-gray-100 rounded-full overflow-hidden border border-gray-200 mb-3">
        <div 
          className="absolute top-0 left-0 h-full bg-green-500 transition-all duration-100 ease-linear shadow-[inset_0_2px_4px_rgba(255,255,255,0.3)]"
          style={{ width: `${station.progress}%` }}
        />
        <div className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-gray-600 z-10">
          {station.isCooking ? 'COOKING...' : 'READY'}
        </div>
      </div>

      {/* Level Up Button */}
      <button
        onClick={() => onLevelUp(station.id)}
        disabled={!canAffordLevelUp}
        className={`w-full py-3 rounded-lg font-bold text-sm flex items-center justify-between px-4 transition-colors border-b-4
          ${canAffordLevelUp 
            ? 'bg-orange-500 hover:bg-orange-600 border-orange-700 text-white' 
            : 'bg-gray-200 border-gray-300 text-gray-400 cursor-not-allowed'}
        `}
      >
        <span>UPGRADE</span>
        <span className="flex items-center gap-1">
           ${formatNumber(currentCost)}
        </span>
      </button>
    </div>
  );
};

export default StationCard;