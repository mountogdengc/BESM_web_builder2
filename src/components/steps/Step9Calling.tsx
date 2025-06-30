import React, { useState } from 'react';
import { Heart, Shield, Lightbulb, Zap, Scale, RotateCcw, Crown, Flag, Search, Filter, X, Star, Users, Skull, DollarSign } from 'lucide-react';
import { Character } from '../../types/character';
import { CALLINGS, CALLING_CATEGORIES, Calling } from '../../data/gameData';
import { usePow } from '../PowEffect';

interface Step9CallingProps {
  character: Character;
  onCallingChange: (calling: string) => void;
}

const getCallingIcon = (calling: Calling) => {
  const iconMap: Record<string, any> = {
    adventurer: Zap,
    advocate: Heart,
    beast_within: Skull,
    boy_scout: Shield,
    defender: Shield,
    fame: Star,
    great_responsibility: Heart,
    hotshot: Zap,
    human_nature: Users,
    idealist: Lightbulb,
    investigator: Lightbulb,
    journeyman: Flag,
    justiciar: Scale,
    juvenile: Zap,
    lone_wolf: Users,
    mentor: Crown,
    outsider: Users,
    pilgrim: Flag,
    redemption: RotateCcw,
    revenge: Skull,
    role_model: Crown,
    soldier: Flag,
    thrill_seeker: Zap,
    tinkerer: Lightbulb,
    wiseacre: Star,
    mercenary: DollarSign,
    destroyer: Skull,
    fallen_angel: Heart,
    greed: DollarSign,
    master_mind: Lightbulb,
    monster: Skull,
    nihilist: Skull,
    rex_mundi: Crown,
    zealot_villain: Heart
  };
  
  return iconMap[calling.id] || Heart;
};

export const Step9Calling: React.FC<Step9CallingProps> = ({
  character,
  onCallingChange
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('heroic');
  const [searchTerm, setSearchTerm] = useState('');
  const [showCallingDetails, setShowCallingDetails] = useState<string | null>(null);
  
  const pow = usePow();
  const powOnFocus = () => {
    if (Math.random() > 0.7) pow(['ZAP!', 'BOOM!', 'WOW!'][Math.floor(Math.random() * 3)]);
  };

  const filteredCallings = CALLINGS.filter(calling => {
    const matchesCategory = selectedCategory === 'all' || calling.category === selectedCategory;
    const matchesSearch = calling.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         calling.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const selectedCalling = CALLINGS.find(c => character.calling.includes(c.name));

  const handleCallingSelect = (calling: Calling) => {
    const callingValue = `${calling.name} - ${calling.description.split('.')[0]}`;
    onCallingChange(callingValue);
  };

  return (
    <div>
      <div className="form-group" style={{ textAlign: 'center', marginBottom: 24 }}>
        <h2 className="panel-title">Choose Your Calling</h2>
        <div className="speech-bubble" style={{ margin: '0 auto', maxWidth: 700 }}>
          What drives your character to be a hero? Your calling is your inner moral compass, guiding your actions and providing motivation in difficult times. Each calling provides specific Karma rewards for roleplaying your character's motivations.
        </div>
      </div>

      {/* Filters */}
      <div className="mb-6">
        <div className="flex flex-wrap gap-4 items-center">
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-gray-500" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              onFocus={powOnFocus}
            >
              <option value="all">All Categories</option>
              {CALLING_CATEGORIES.map(category => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
          
          <div className="flex items-center space-x-2 flex-1 max-w-md">
            <Search className="w-4 h-4 text-gray-500" />
            <input
              type="text"
              placeholder="Search callings..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              onFocus={powOnFocus}
            />
          </div>
        </div>
      </div>

      {/* Selected Calling Display */}
      {selectedCalling && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-6">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h4 className="font-semibold text-green-800 mb-2">
                Selected: {selectedCalling.name}
              </h4>
              <p className="text-green-700 mb-3">{selectedCalling.description}</p>
              <div className="text-sm text-green-600">
                <p className="font-medium mb-2">Karma Rewards:</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {selectedCalling.karmaRewards.map((reward, index) => (
                    <div key={index} className="flex items-start space-x-2">
                      <span className="font-bold text-green-800">+{reward.amount}</span>
                      <span className="text-xs">{reward.description}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <button
              onClick={() => onCallingChange('')}
              className="p-2 text-green-600 hover:text-green-800"
              title="Clear Selection"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Callings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {filteredCallings.map((calling) => {
          const Icon = getCallingIcon(calling);
          const isSelected = character.calling.includes(calling.name);
          
          return (
            <div key={calling.id} className="relative">
              <button
                onClick={() => handleCallingSelect(calling)}
                className={`w-full p-4 rounded-lg border-2 text-left transition-all duration-200 hover:shadow-lg ${
                  isSelected
                    ? 'border-blue-500 bg-blue-50 shadow-md'
                    : 'border-gray-200 bg-white hover:border-blue-300'
                }`}
                onFocus={powOnFocus}
              >
                <div className="flex items-start space-x-3">
                  <div className={`p-2 rounded-lg ${
                    isSelected ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600'
                  }`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-bold text-gray-900 mb-1 truncate">{calling.name}</h3>
                    <p className="text-sm text-gray-600 line-clamp-3">{calling.description}</p>
                    
                    <div className="mt-2 flex items-center space-x-2">
                      <span className={`px-2 py-1 text-xs font-medium rounded ${
                        calling.category === 'heroic' ? 'bg-blue-100 text-blue-800' :
                        calling.category === 'villainous' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {calling.category.charAt(0).toUpperCase() + calling.category.slice(1)}
                      </span>
                      <span className="text-xs text-gray-500">
                        {calling.karmaRewards.length} rewards
                      </span>
                    </div>
                  </div>
                </div>
              </button>
              
              <button
                onClick={() => setShowCallingDetails(showCallingDetails === calling.id ? null : calling.id)}
                className="absolute top-2 right-2 p-1 text-gray-400 hover:text-gray-600"
                title="View Details"
              >
                <Star className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Calling Details Modal */}
      {showCallingDetails && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-bold text-gray-900">Calling Details</h3>
                <button
                  onClick={() => setShowCallingDetails(null)}
                  className="p-2 text-gray-500 hover:text-gray-700"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>
            
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-100px)]">
              {(() => {
                const calling = CALLINGS.find(c => c.id === showCallingDetails);
                if (!calling) return null;
                
                const Icon = getCallingIcon(calling);
                
                return (
                  <div>
                    <div className="flex items-center space-x-4 mb-6">
                      <div className="p-3 bg-blue-100 text-blue-600 rounded-lg">
                        <Icon className="w-8 h-8" />
                      </div>
                      <div>
                        <h4 className="text-2xl font-bold text-gray-900">{calling.name}</h4>
                        <span className={`px-3 py-1 text-sm font-medium rounded ${
                          calling.category === 'heroic' ? 'bg-blue-100 text-blue-800' :
                          calling.category === 'villainous' ? 'bg-red-100 text-red-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {calling.category.charAt(0).toUpperCase() + calling.category.slice(1)} Calling
                        </span>
                      </div>
                    </div>
                    
                    <div className="mb-6">
                      <h5 className="text-lg font-semibold text-gray-900 mb-3">Description</h5>
                      <p className="text-gray-700 leading-relaxed">{calling.description}</p>
                    </div>
                    
                    <div>
                      <h5 className="text-lg font-semibold text-gray-900 mb-3">Karma Rewards</h5>
                      <div className="space-y-3">
                        {calling.karmaRewards.map((reward, index) => (
                          <div key={index} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                            <span className="font-bold text-blue-600 text-lg">+{reward.amount}</span>
                            <p className="text-gray-700">{reward.description}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    <div className="mt-6 pt-6 border-t border-gray-200">
                      <h5 className="text-lg font-semibold text-gray-900 mb-3">How to Use This Calling</h5>
                      <div className="text-sm text-gray-600 space-y-2">
                        <p>• Your calling provides roleplaying guidance and mechanical benefits</p>
                        <p>• When you act according to your calling, you can earn Karma rewards</p>
                        <p>• The Judge may compel your calling, paying you Karma</p>
                        <p>• Ignoring your calling when compelled requires a Psyche FEAT</p>
                        <p>• Your calling can evolve as your character grows and changes</p>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      )}

      {filteredCallings.length === 0 && (
        <div className="text-center py-8">
          <p className="text-gray-500">No callings found matching your criteria.</p>
        </div>
      )}

      {/* Guidelines */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mt-6">
        <h4 className="font-semibold text-yellow-800 mb-2">About Callings:</h4>
        <div className="text-sm text-yellow-700 space-y-2">
          <ul className="space-y-1">
            <li>• <strong>Heroic Callings:</strong> For characters who fight for justice and the greater good</li>
            <li>• <strong>Unaligned Callings:</strong> For characters who operate outside traditional hero/villain dynamics</li>
            <li>• <strong>Villainous Callings:</strong> For characters who pursue selfish or destructive goals</li>
            <li>• Your calling should reflect your character's core motivation and values</li>
            <li>• Consider how your origin and background shaped this calling</li>
            <li>• Think about situations where your calling might conflict with easier choices</li>
            <li>• Each calling provides specific Karma rewards for roleplaying your character's motivations</li>
          </ul>
        </div>
      </div>
    </div>
  );
};