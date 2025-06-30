import React from 'react';
import { ArrowUp, ArrowDown, Plus, Minus } from 'lucide-react';
import { RankPool } from '../types/character';

interface RankDisplayProps {
  available: RankPool;
  total: RankPool;
  showSpent?: boolean;
  onCombineRank?: (rank: keyof RankPool) => void;
  onSplitRank?: (rank: keyof RankPool) => void;
  campaignLimit?: string;
  aboveCapRanks?: number;
}

export const RankDisplay: React.FC<RankDisplayProps> = ({ 
  available, 
  total, 
  showSpent = false,
  onCombineRank,
  onSplitRank,
  campaignLimit,
  aboveCapRanks = 0
}) => {
  const allRanks = ['CZ5000', 'GL3000', 'DV1000', 'WN500', 'LG200', 'AS150', 'UN100', 'MG75', 'AM50', 'IN40', 'RM30', 'EX20', 'GD10', 'TY06', 'PR04', 'FE02'] as const;
  const rankValues = ['FE02', 'PR04', 'TY06', 'GD10', 'EX20', 'RM30', 'IN40', 'AM50', 'MG75', 'UN100', 'AS150', 'LG200', 'WN500', 'DV1000', 'GL3000', 'CZ5000'];

  // Get the +1RS rank above campaign limit
  const getAboveLimitRank = () => {
    if (!campaignLimit) return null;
    const campaignLimitIndex = rankValues.indexOf(campaignLimit);
    return rankValues[campaignLimitIndex + 1] || null;
  };

  const aboveLimitRank = getAboveLimitRank();

  // Determine which ranks to show
  const getVisibleRanks = () => {
    const visibleRanks = allRanks.filter(rank => {
      // Always show TY06
      if (rank === 'TY06') return true;
      
      // Show ranks that have any count (available or total)
      if (total[rank] > 0 || available[rank] > 0) return true;
      
      // Always show the +1RS rank above campaign limit
      if (rank === aboveLimitRank) return true;
      
      return false;
    });
    
    return visibleRanks;
  };

  const visibleRanks = getVisibleRanks();

  const canCombine = (rank: keyof RankPool) => {
    if (rank === 'CZ5000') return false; // Can't combine highest rank
    if (rank === 'TY06') return false; // TY06 cannot be combined during character creation
    // Don't allow combining the +1RS rank above campaign limit to prevent going +2RS
    if (rank === aboveLimitRank) return false;
    return available[rank] >= 2;
  };

  const canSplit = (rank: keyof RankPool) => {
    if (rank === 'TY06') return false; // Can't split lowest rank
    
    // Don't allow splitting GD10 because it becomes TY06 which can't be recombined
    if (rank === 'GD10') return false;
    
    return available[rank] >= 1;
  };

  const isAboveCampaignLimit = (rank: string) => {
    if (!campaignLimit) return false;
    const campaignLimitIndex = rankValues.indexOf(campaignLimit);
    const rankIndex = rankValues.indexOf(rank);
    return rankIndex > campaignLimitIndex;
  };

  const isOnePlusAboveLimit = (rank: string) => {
    if (!campaignLimit) return false;
    const campaignLimitIndex = rankValues.indexOf(campaignLimit);
    const rankIndex = rankValues.indexOf(rank);
    return rankIndex === campaignLimitIndex + 1;
  };

  const getCombineTooltip = (rank: keyof RankPool) => {
    if (rank === 'TY06') return 'TY06 ranks cannot be combined during character creation';
    if (rank === 'CZ5000') return 'Cannot combine highest rank';
    if (rank === aboveLimitRank) return 'Cannot combine +1RS rank to prevent going +2RS above limit';
    return `Combine 2 ${rank} into 1 higher rank`;
  };

  const getSplitTooltip = (rank: keyof RankPool) => {
    if (rank === 'TY06') return 'Cannot split lowest rank';
    if (rank === 'GD10') return 'Cannot split GD10 - would become TY06 which cannot be recombined';
    return `Split ${rank} into 2 lower ranks`;
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-gray-700">Rank Pool</h3>
        {campaignLimit && (
          <div className="text-xs text-gray-500">
            Campaign Limit: {campaignLimit}
            {aboveCapRanks > 0 && (
              <span className="ml-2 px-2 py-1 bg-orange-100 text-orange-800 rounded">
                +1RS Used: {aboveCapRanks}/1
              </span>
            )}
          </div>
        )}
      </div>
      
      <div className="space-y-2">
        {visibleRanks.map(rank => {
          const totalCount = total[rank];
          const availableCount = available[rank];
          const spentCount = totalCount - availableCount;
          
          const isAboveLimit = isAboveCampaignLimit(rank);
          const isOnePlus = isOnePlusAboveLimit(rank);
          
          return (
            <div key={rank} className={`flex items-center justify-between p-3 rounded border transition-colors ${
              isAboveLimit 
                ? isOnePlus 
                  ? 'bg-orange-50 border-orange-200' 
                  : 'bg-red-50 border-red-200'
                : 'bg-gray-50 border-gray-200'
            }`}>
              <div className="flex items-center space-x-3">
                <span className={`text-sm font-medium ${
                  isAboveLimit 
                    ? isOnePlus 
                      ? 'text-orange-700' 
                      : 'text-red-700'
                    : 'text-gray-600'
                }`}>
                  {rank}
                </span>
                
                {isAboveLimit && (
                  <span className={`text-xs px-2 py-1 rounded ${
                    isOnePlus 
                      ? 'bg-orange-200 text-orange-800' 
                      : 'bg-red-200 text-red-800'
                  }`}>
                    {isOnePlus ? '+1RS' : 'Above Limit'}
                  </span>
                )}
              </div>
              
              <div className="flex items-center space-x-2">
                {/* Rank manipulation buttons */}
                {onCombineRank && onSplitRank && (
                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => onSplitRank(rank)}
                      disabled={!canSplit(rank)}
                      className="p-1 text-blue-600 hover:bg-blue-100 rounded disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                      title={getSplitTooltip(rank)}
                    >
                      <ArrowDown className="w-3 h-3" />
                    </button>
                    
                    <button
                      onClick={() => onCombineRank(rank)}
                      disabled={!canCombine(rank)}
                      className="p-1 text-green-600 hover:bg-green-100 rounded disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                      title={getCombineTooltip(rank)}
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                  </div>
                )}
                
                {/* Rank counts */}
                <div className="flex items-center space-x-2 min-w-[60px] justify-end">
                  {showSpent && spentCount > 0 && (
                    <span className="text-xs text-red-600 font-medium">-{spentCount}</span>
                  )}
                  <span className={`text-sm font-bold ${
                    availableCount > 0 ? 'text-blue-600' : 'text-gray-400'
                  }`}>
                    {rank === 'TY06' ? '∞' : availableCount}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      
      {onCombineRank && onSplitRank && (
        <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <h4 className="text-sm font-semibold text-blue-800 mb-2">Rank Management</h4>
          <div className="text-xs text-blue-700 space-y-1">
            <div className="flex items-center space-x-2">
              <ArrowUp className="w-3 h-3" />
              <span>Combine: 2 ranks → 1 higher rank</span>
            </div>
            <div className="flex items-center space-x-2">
              <ArrowDown className="w-3 h-3" />
              <span>Split: 1 rank → 2 lower ranks</span>
            </div>
            <div className="mt-2 text-orange-700">
              <strong>Important:</strong> TY06 ranks cannot be combined during character creation
            </div>
            <div className="text-orange-700">
              <strong>Protection:</strong> GD10 cannot be split to prevent TY06 trap
            </div>
            <div className="text-orange-700">
              <strong>Limit:</strong> Only 1 ability/power can be +1RS above campaign limit
            </div>
            <div className="text-orange-700">
              <strong>Note:</strong> +1RS ranks cannot be combined further to prevent +2RS
            </div>
          </div>
        </div>
      )}
    </div>
  );
};