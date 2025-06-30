import React, { useState } from 'react';
import { User, MapPin, Users, Calendar, Ruler, Weight, Eye, Palette, Download, Shield, Skull, Minus, FileText, Coins, Calculator, AlertTriangle } from 'lucide-react';
import { Character, RankPool } from '../../types/character';
import { RANK_VALUES } from '../../data/gameData';
import { exportCharacterToPDF, exportCharacterToFormFillablePDF } from '../../utils/pdfExport';
import { usePow } from '../PowEffect';
import { CharacterCard } from '../CharacterCard';

interface Step10FinalTouchesProps {
  character: Character;
  onCharacterChange: (updates: Partial<Character>) => void;
  canSpendRank: (rank: keyof RankPool, amount?: number) => boolean;
  spendRank: (rank: keyof RankPool, amount?: number) => void;
  refundRank: (rank: keyof RankPool, amount?: number) => void;
  availableRanks: RankPool;
}

const SIDES = [
  {
    id: 'heroic',
    name: 'Heroic',
    description: 'Champion of justice and protector of the innocent',
    icon: Shield,
    color: 'blue'
  },
  {
    id: 'villainous',
    name: 'Villainous',
    description: 'Pursuer of personal gain, often at others\' expense',
    icon: Skull,
    color: 'red'
  },
  {
    id: 'unaligned',
    name: 'Unaligned',
    description: 'Neutral party with their own agenda',
    icon: Minus,
    color: 'gray'
  }
];

export const Step10FinalTouches: React.FC<Step10FinalTouchesProps> = ({
  character,
  onCharacterChange,
  canSpendRank,
  spendRank,
  refundRank,
  availableRanks
}) => {
  const [showRankConversion, setShowRankConversion] = useState(false);
  const [convertedKarma, setConvertedKarma] = useState(0);
  
  const pow = usePow();
  
  const handleInputChange = (field: keyof Character, value: string | number) => {
    onCharacterChange({ [field]: value });
  };

  const handleSideChange = (side: 'heroic' | 'villainous' | 'unaligned') => {
    onCharacterChange({ side });
  };

  const handleResourceRankChange = (newRank: string) => {
    const currentRank = character.resources;
    
    // Refund the current rank if it's not TY06
    if (currentRank !== 'TY06') {
      refundRank(currentRank as keyof RankPool);
    }
    
    // Spend the new rank if it's not TY06
    if (newRank !== 'TY06') {
      spendRank(newRank as keyof RankPool);
    }
    
    onCharacterChange({ resources: newRank });
  };

  const handleExportPDF = async () => {
    try {
      await exportCharacterToPDF(character);
    } catch (error) {
      console.error('Failed to export PDF:', error);
      alert('Failed to export PDF. Please try again.');
    }
  };

  const handleExportFormFillablePDF = async () => {
    try {
      await exportCharacterToFormFillablePDF(character);
    } catch (error) {
      console.error('Failed to export form-fillable PDF:', error);
      alert('Failed to export form-fillable PDF. Please ensure the PDF template is available and try again.');
    }
  };

  // Calculate secondary abilities
  const calculateHealth = () => {
    const abilities = character.abilities;
    const getRankNumber = (rank: string) => {
      const rankMap: Record<string, number> = {
        'FE02': 2, 'PR04': 4, 'TY06': 6, 'GD10': 10, 'EX20': 20, 'RM30': 30,
        'IN40': 40, 'AM50': 50, 'MG75': 75, 'UN100': 100, 'SP150': 150,
        'FN200': 200, 'LG500': 500, 'WN1000': 1000
      };
      return rankMap[rank] || 6;
    };
    
    return getRankNumber(abilities.fighting) + 
           getRankNumber(abilities.agility) + 
           getRankNumber(abilities.strength) + 
           getRankNumber(abilities.endurance);
  };

  const calculateMind = () => {
    const abilities = character.abilities;
    const getRankNumber = (rank: string) => {
      const rankMap: Record<string, number> = {
        'FE02': 2, 'PR04': 4, 'TY06': 6, 'GD10': 10, 'EX20': 20, 'RM30': 30,
        'IN40': 40, 'AM50': 50, 'MG75': 75, 'UN100': 100, 'SP150': 150,
        'FN200': 200, 'LG500': 500, 'WN1000': 1000
      };
      return rankMap[rank] || 6;
    };
    
    return getRankNumber(abilities.reason) + 
           getRankNumber(abilities.intuition) + 
           getRankNumber(abilities.psyche) + 
           getRankNumber(abilities.dynamic);
  };

  const calculateKarma = () => {
    const abilities = character.abilities;
    const getRankNumber = (rank: string) => {
      const rankMap: Record<string, number> = {
        'FE02': 2, 'PR04': 4, 'TY06': 6, 'GD10': 10, 'EX20': 20, 'RM30': 30,
        'IN40': 40, 'AM50': 50, 'MG75': 75, 'UN100': 100, 'SP150': 150,
        'FN200': 200, 'LG500': 500, 'WN1000': 1000
      };
      return rankMap[rank] || 6;
    };
    
    return getRankNumber(abilities.fighting) + 
           getRankNumber(abilities.agility) + 
           getRankNumber(abilities.strength) + 
           getRankNumber(abilities.endurance) +
           getRankNumber(abilities.reason) + 
           getRankNumber(abilities.intuition) + 
           getRankNumber(abilities.psyche) + 
           getRankNumber(abilities.dynamic);
  };

  const calculateInitiative = () => {
    const getRankIndex = (rank: string) => {
      return Math.max(0, RANK_VALUES.indexOf(rank) - 2); // TY06 is index 2, so subtract 2 to get bonus
    };
    
    return getRankIndex(character.abilities.agility) + getRankIndex(character.abilities.intuition);
  };

  // Calculate leftover ranks and potential karma conversion
  const calculateLeftoverRanks = () => {
    const leftover: { rank: keyof RankPool; count: number; karmaValue: number }[] = [];
    let totalKarmaValue = 0;
    
    Object.entries(availableRanks).forEach(([rank, count]) => {
      if (count > 0 && rank !== 'TY06') { // TY06 is unlimited, don't count as leftover
        const rankNumber = getRankNumber(rank);
        leftover.push({
          rank: rank as keyof RankPool,
          count,
          karmaValue: count * rankNumber
        });
        totalKarmaValue += count * rankNumber;
      }
    });
    
    return { leftover, totalKarmaValue };
  };

  const getRankNumber = (rank: string) => {
    const rankMap: Record<string, number> = {
      'FE02': 2, 'PR04': 4, 'TY06': 6, 'GD10': 10, 'EX20': 20, 'RM30': 30,
      'IN40': 40, 'AM50': 50, 'MG75': 75, 'UN100': 100, 'AS150': 150,
      'LG200': 200, 'WN500': 500, 'DV1000': 1000, 'GL3000': 3000, 'CZ5000': 5000
    };
    return rankMap[rank] || 6;
  };

  const handleConvertLeftoverRanks = () => {
    const { totalKarmaValue } = calculateLeftoverRanks();
    setConvertedKarma(totalKarmaValue);
    
    // Clear all leftover ranks by spending them all
    Object.entries(availableRanks).forEach(([rank, count]) => {
      if (rank !== 'TY06' && count > 0) {
        // Spend all ranks of this type to clear them
        for (let i = 0; i < count; i++) {
          spendRank(rank as keyof RankPool);
        }
      }
    });
    
    setShowRankConversion(false);
  };

  const health = calculateHealth();
  const mind = calculateMind();
  const karma = calculateKarma();
  const initiative = calculateInitiative();
  const { leftover, totalKarmaValue } = calculateLeftoverRanks();

  const selectedSide = SIDES.find(side => side.id === character.side) || SIDES[0];

  // Helper to map renown value to rank
  const getRenownRank = (renown: number) => {
    // Ranges: FE02 (0-3), PR04 (4-5), TY06 (6-9), GD10 (10-15), EX20 (16-25), RM30 (26-35), IN40 (36-45), AM50 (46-60), MG75 (61-74), UN100 (75-99), AS150 (100-149), LG200 (150-199), WN500 (200-499), DV1000 (500-999), GL3000 (1000-2999), CZ5000 (3000+)
    if (renown >= 3000) return 'CZ5000';
    if (renown >= 1000) return 'GL3000';
    if (renown >= 500) return 'DV1000';
    if (renown >= 200) return 'WN500';
    if (renown >= 150) return 'LG200';
    if (renown >= 100) return 'AS150';
    if (renown >= 75) return 'UN100';
    if (renown >= 61) return 'MG75';
    if (renown >= 46) return 'AM50';
    if (renown >= 36) return 'IN40';
    if (renown >= 26) return 'RM30';
    if (renown >= 16) return 'EX20';
    if (renown >= 10) return 'GD10';
    if (renown >= 6) return 'TY06';
    if (renown >= 4) return 'PR04';
    return 'FE02';
  };

  const getRenownLabel = (side?: 'heroic' | 'villainous' | 'unaligned') => {
    if (side === 'villainous') return 'Infamy';
    if (side === 'unaligned') return 'Reputation';
    return 'Renown';
  };

  // POW! on field focus helper
  const powOnFocus = () => {
    if (Math.random() > 0.7) pow(['ZAP!', 'BOOM!', 'WOW!'][Math.floor(Math.random() * 3)]);
  };

  return (
    <div>
      <div className="form-group" style={{ textAlign: 'center', marginBottom: 24 }}>
        <h2 className="panel-title">Final Touches</h2>
        <div className="speech-bubble" style={{ margin: '0 auto', maxWidth: 700 }}>
          It's time to put it all together! Tally up your Health, Mind, and Karma. Buy your Resources Rank (same as purchasing Primary Abilities), and do all your final calculations so you have no leftover Ranks to spend. If you are unable to spend all of your Ranks, you can cash in any leftover as Karma to your starting Karma Pool at face value.
        </div>
      </div>

      {/* Final Calculations Alert */}
      {leftover.length > 0 && (
        <div className="mb-8 bg-yellow-50 border border-yellow-200 rounded-lg p-6">
          <div className="flex items-center space-x-3 mb-4">
            <AlertTriangle className="w-6 h-6 text-yellow-600" />
            <h3 className="text-lg font-semibold text-yellow-800">Leftover Ranks Detected</h3>
          </div>
          <div className="text-yellow-700 mb-4">
            <p className="mb-2">You have leftover ranks that can be converted to Karma:</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
              {leftover.map(({ rank, count, karmaValue }) => (
                <div key={rank} className="bg-yellow-100 rounded p-2">
                  <div className="font-medium">{rank}: {count}</div>
                  <div className="text-xs">= {karmaValue} Karma</div>
                </div>
              ))}
            </div>
            <div className="mt-3 p-3 bg-yellow-200 rounded">
              <strong>Total Karma Value: {totalKarmaValue}</strong>
            </div>
          </div>
          <button
            onClick={() => setShowRankConversion(true)}
            className="px-4 py-2 bg-yellow-600 text-white rounded-md hover:bg-yellow-700 transition-colors"
          >
            Convert to Karma
          </button>
        </div>
      )}

      {/* Karma Conversion Modal */}
      {showRankConversion && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Convert Leftover Ranks to Karma</h3>
            <div className="mb-4">
              <p className="text-gray-700 mb-3">
                You can convert your leftover ranks to Karma at face value:
              </p>
              <div className="space-y-2 text-sm">
                {leftover.map(({ rank, count, karmaValue }) => (
                  <div key={rank} className="flex justify-between">
                    <span>{count}x {rank}</span>
                    <span>= {karmaValue} Karma</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 p-3 bg-green-100 rounded">
                <strong>Total: {totalKarmaValue} Karma</strong>
              </div>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={handleConvertLeftoverRanks}
                className="flex-1 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
              >
                Convert
              </button>
              <button
                onClick={() => setShowRankConversion(false)}
                className="flex-1 px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Export Buttons */}
      <div className="mb-8 text-center space-y-4">
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={handleExportPDF}
            className="comic-button"
          >
            <Download className="w-5 h-5" />
            <span>Export Custom Character Sheet</span>
          </button>
          
          <button
            onClick={handleExportFormFillablePDF}
            className="comic-button"
          >
            <FileText className="w-5 h-5" />
            <span>Export Official Form-Fillable Sheet</span>
          </button>
        </div>
        
        <div className="text-sm text-gray-600 max-w-2xl mx-auto">
          <p className="mb-2">
            <strong>Custom Sheet:</strong> Generates a beautifully formatted PDF with all your character details.
          </p>
          <p>
            <strong>Official Sheet:</strong> Fills out the official Heroic RPG character sheet form with your data.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Character Details */}
        <div className="space-y-6">
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
              <User className="w-5 h-5 mr-2" />
              Character Details
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Hero Name
                </label>
                <input
                  type="text"
                  value={character.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g., Euphony"
                  onFocus={powOnFocus}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Real Name
                </label>
                <input
                  type="text"
                  value={character.identity}
                  onChange={(e) => handleInputChange('identity', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g., Tove Saga Lund"
                  onFocus={powOnFocus}
                />
              </div>
              
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Base of Operations
                </label>
                <input
                  type="text"
                  value={character.baseOfOperations || ''}
                  onChange={(e) => handleInputChange('baseOfOperations', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g., Downtown Music District"
                  onFocus={powOnFocus}
                />
              </div>
              
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Known Relatives
                </label>
                <input
                  type="text"
                  value={character.knownRelatives || ''}
                  onChange={(e) => handleInputChange('knownRelatives', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g., Detective Sarah Lund (mother)"
                  onFocus={powOnFocus}
                />
              </div>
            </div>
          </div>

          {/* Side Selection */}
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">
              Character Side
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              Choose your character's moral alignment and general approach to conflicts.
            </p>
            
            <div className="grid grid-cols-1 gap-3">
              {SIDES.map((side) => {
                const Icon = side.icon;
                const isSelected = character.side === side.id;
                
                return (
                  <button
                    key={side.id}
                    onClick={() => handleSideChange(side.id as 'heroic' | 'villainous' | 'unaligned')}
                    className={`p-4 rounded-lg border-2 text-left transition-all duration-200 hover:shadow-md ${
                      isSelected
                        ? side.color === 'blue' 
                          ? 'border-blue-500 bg-blue-50' 
                          : side.color === 'red'
                          ? 'border-red-500 bg-red-50'
                          : 'border-gray-500 bg-gray-50'
                        : 'border-gray-200 bg-white hover:border-gray-300'
                    }`}
                    onFocus={powOnFocus}
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`p-2 rounded-lg ${
                        isSelected
                          ? side.color === 'blue'
                            ? 'bg-blue-500 text-white'
                            : side.color === 'red'
                            ? 'bg-red-500 text-white'
                            : 'bg-gray-500 text-white'
                          : 'bg-gray-100 text-gray-600'
                      }`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900">{side.name}</h4>
                        <p className="text-sm text-gray-600">{side.description}</p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
              <Calendar className="w-5 h-5 mr-2" />
              Physical Details
            </h3>
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Gender
                </label>
                <input
                  type="text"
                  value={character.gender || ''}
                  onChange={(e) => handleInputChange('gender', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g., Female"
                  onFocus={powOnFocus}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Age
                </label>
                <input
                  type="number"
                  value={character.age || ''}
                  onChange={(e) => handleInputChange('age', parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="25"
                  onFocus={powOnFocus}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Height
                </label>
                <input
                  type="text"
                  value={character.height || ''}
                  onChange={(e) => handleInputChange('height', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder={'5\'6"'}
                  onFocus={powOnFocus}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Weight
                </label>
                <input
                  type="text"
                  value={character.weight || ''}
                  onChange={(e) => handleInputChange('weight', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="130 lbs"
                  onFocus={powOnFocus}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Hair Color
                </label>
                <input
                  type="text"
                  value={character.hairColor || ''}
                  onChange={(e) => handleInputChange('hairColor', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Black"
                  onFocus={powOnFocus}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Eye Color
                </label>
                <input
                  type="text"
                  value={character.eyeColor || ''}
                  onChange={(e) => handleInputChange('eyeColor', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Brown"
                  onFocus={powOnFocus}
                />
              </div>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
              <Coins className="w-5 h-5 mr-2" />
              Resources
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              Purchase your Resources Rank using available ranks (same as purchasing Primary Abilities).
            </p>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Resources Rank
              </label>
              <select
                value={character.resources}
                onChange={(e) => handleResourceRankChange(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                onFocus={powOnFocus}
              >
                <option value="FE02">FE02 - Unemployed, Government assistance</option>
                <option value="PR04">PR04 - Freelancers, students, lower class</option>
                <option value="TY06">TY06 - Full time employee, minimum wage</option>
                <option value="GD10">GD10 - Professional, middle-class</option>
                <option value="EX20">EX20 - Small business, upper-middle class</option>
                <option value="RM30">RM30 - Large business, upper class</option>
                <option value="IN40">IN40 - Standard corporation, millionaire</option>
                <option value="AM50">AM50 - Large corporation, multi-millionaire</option>
                <option value="MG75">MG75 - Multinational, billionaire, the 1%</option>
                <option value="UN100">UN100 - Megacorp, major nation, the 1% of the 1%</option>
              </select>
            </div>
            
            <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="text-sm text-blue-700">
                <p><strong>Current Cost:</strong> {character.resources === 'TY06' ? 'Free (default)' : character.resources}</p>
                <p><strong>Available Ranks:</strong></p>
                <div className="grid grid-cols-2 gap-1 text-xs mt-1">
                  {Object.entries(availableRanks).map(([rank, count]) => (
                    count > 0 && (
                      <div key={rank} className="flex justify-between">
                        <span>{rank}:</span>
                        <span className="font-medium">{count}</span>
                      </div>
                    )
                  )).filter(Boolean)}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Secondary Abilities & Background */}
        <div className="space-y-6">
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
              <Calculator className="w-5 h-5 mr-2" />
              Secondary Abilities
            </h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <h4 className="font-semibold text-red-800 mb-2">Health</h4>
                <div className="text-2xl font-bold text-red-900">{health}</div>
                <p className="text-xs text-red-600 mt-1">Fighting + Agility + Strength + Endurance</p>
              </div>
              
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-semibold text-blue-800 mb-2">Mind</h4>
                <div className="text-2xl font-bold text-blue-900">{mind}</div>
                <p className="text-xs text-blue-600 mt-1">Reason + Intuition + Psyche + Dynamic</p>
              </div>
              
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h4 className="font-semibold text-green-800 mb-2">Karma</h4>
                <div className="text-2xl font-bold text-green-900">{karma + convertedKarma}</div>
                <p className="text-xs text-green-600 mt-1">
                  Sum of all ability rank numbers
                  {convertedKarma > 0 && <span className="block">+ {convertedKarma} from leftover ranks</span>}
                </p>
              </div>
              
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                <h4 className="font-semibold text-purple-800 mb-2">Initiative</h4>
                <div className="text-2xl font-bold text-purple-900">+{initiative}</div>
                <p className="text-xs text-purple-600 mt-1">Agility + Intuition bonus</p>
              </div>
              
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <h4 className="font-semibold text-yellow-800 mb-2">{getRenownLabel(character.side as 'heroic' | 'villainous' | 'unaligned' | undefined)}</h4>
                <div className="text-2xl font-bold text-yellow-900">
                  {character.renown} <span className="text-base font-medium ml-2">({getRenownRank(character.renown)})</span>
                </div>
                <p className="text-xs text-yellow-600 mt-1">Reputation and standing</p>
              </div>
              
              <div className={`border rounded-lg p-4 ${
                selectedSide.color === 'blue' ? 'bg-blue-50 border-blue-200' :
                selectedSide.color === 'red' ? 'bg-red-50 border-red-200' :
                'bg-gray-50 border-gray-200'
              }`}>
                <h4 className={`font-semibold mb-2 ${
                  selectedSide.color === 'blue' ? 'text-blue-800' :
                  selectedSide.color === 'red' ? 'text-red-800' :
                  'text-gray-800'
                }`}>Side</h4>
                <div className={`text-lg font-bold ${
                  selectedSide.color === 'blue' ? 'text-blue-900' :
                  selectedSide.color === 'red' ? 'text-red-900' :
                  'text-gray-900'
                }`}>{selectedSide.name}</div>
                <p className={`text-xs mt-1 ${
                  selectedSide.color === 'blue' ? 'text-blue-600' :
                  selectedSide.color === 'red' ? 'text-red-600' :
                  'text-gray-600'
                }`}>{selectedSide.description}</p>
              </div>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">
              Appearance
            </h3>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Physical Appearance
              </label>
              <textarea
                value={character.appearance || ''}
                onChange={(e) => handleInputChange('appearance', e.target.value)}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Describe your character's physical appearance, costume, and distinctive features..."
                onFocus={powOnFocus}
              />
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">
              Background
            </h3>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Character Background
              </label>
              <textarea
                value={character.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                rows={6}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Tell your character's story - their origin, motivations, personality, and what drives them..."
                onFocus={powOnFocus}
              />
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">
              Notes
            </h3>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Additional Notes
              </label>
              <textarea
                value={character.notes || ''}
                onChange={(e) => handleInputChange('notes', e.target.value)}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Any additional notes, special rules, or reminders about your character..."
                onFocus={powOnFocus}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 bg-green-50 border border-green-200 rounded-lg p-6">
        <h4 className="font-semibold text-green-800 mb-2">Character Complete!</h4>
        <p className="text-green-700">
          Your character is now ready for adventures! Review all the details above and make any final adjustments. 
          Remember that characters can grow and evolve through play, gaining new abilities, contacts, and experiences.
          Use the export buttons above to download your character sheet in your preferred format.
        </p>
        {leftover.length === 0 && (
          <p className="text-green-600 mt-2 font-medium">
            ✓ All ranks have been spent! Your character is fully optimized.
          </p>
        )}
      </div>

      <div style={{ marginTop: 48 }}>
        <CharacterCard character={character} />
      </div>
    </div>
  );
};