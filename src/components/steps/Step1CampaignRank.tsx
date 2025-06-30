import React from 'react';
import { Shield, Sword, Globe, Crown } from 'lucide-react';
import { Character } from '../../types/character';
import { usePow } from '../PowEffect';

interface Step1CampaignRankProps {
  character: Character;
  onCampaignRankChange: (rank: Character['campaignRank']) => void;
}

const campaignOptions = [
  {
    id: 'street' as const,
    name: 'Street/Low Level',
    rank: 'RM30',
    icon: Shield,
    description: 'Local heroes dealing with street-level crime',
    examples: 'Neighborhood watch, small-time vigilantes'
  },
  {
    id: 'mid' as const,
    name: 'Mid-Level',
    rank: 'AM50', 
    icon: Sword,
    description: 'Regional heroes with moderate powers',
    examples: 'City protectors, team members'
  },
  {
    id: 'world' as const,
    name: 'World Class',
    rank: 'UN100',
    icon: Globe,
    description: 'Global heroes with significant influence',
    examples: 'International champions, major league heroes'
  },
  {
    id: 'godlike' as const,
    name: 'Godlike',
    rank: 'DV1000',
    icon: Crown,
    description: 'Cosmic-level beings with immense power',
    examples: 'Gods, cosmic entities, reality shapers'
  }
];

export const Step1CampaignRank: React.FC<Step1CampaignRankProps> = ({
  character,
  onCampaignRankChange
}) => {
  const pow = usePow();
  return (
    <div>
      <div className="form-group" style={{ textAlign: 'center', marginBottom: 24 }}>
        <h2 className="panel-title">Choose Campaign Rank</h2>
        <div className="speech-bubble" style={{ margin: '0 auto', maxWidth: 600 }}>
          Select the power level for your campaign. This determines the highest starting rank intensity available for character abilities and powers.
        </div>
      </div>

      <div className="form-group" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 24 }}>
        {campaignOptions.map((option) => {
          const Icon = option.icon;
          const isSelected = character.campaignRank === option.id;
          return (
            <button
              key={option.id}
              type="button"
              className={`comic-button${isSelected ? ' action-burst' : ''}`}
              style={{ width: '100%', minHeight: 160, marginBottom: 8, borderColor: isSelected ? '#ff0000' : '#000', background: isSelected ? 'linear-gradient(90deg, #ffff00 0%, #ffa500 100%)' : undefined, color: isSelected ? '#000' : undefined, borderRadius: 12, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24 }}
              onClick={() => {
                onCampaignRankChange(option.id);
                pow(['POW!','ZAP!','WOW!'][Math.floor(Math.random()*3)]);
              }}
            >
              <span style={{ fontSize: 32, marginBottom: 8 }}><Icon /></span>
              <span
                style={{
                  fontWeight: 'bold',
                  fontSize: 28,
                  color: '#fff',
                  letterSpacing: 1,
                  textShadow: `
                    -2px -2px 0 #000,
                     2px -2px 0 #000,
                    -2px  2px 0 #000,
                     2px  2px 0 #000
                  `,
                  textAlign: 'center',
                  marginBottom: 8,
                }}
              >
                {option.name.toUpperCase()}
              </span>
              <span style={{ fontSize: 20, background: '#fff', color: '#ff0000', border: '2px solid #000', borderRadius: 8, padding: '4px 18px', fontWeight: 'bold', boxShadow: '2px 2px 0 #000', marginBottom: 10, textAlign: 'center' }}>{option.rank}</span>
              <div
                style={{
                  fontSize: 15,
                  color: '#002060',
                  marginTop: 4,
                  fontWeight: 'bold',
                  letterSpacing: 1,
                  textShadow: `
                    -1px -1px 0 #fff,
                     1px -1px 0 #fff,
                    -1px  1px 0 #fff,
                     1px  1px 0 #fff,
                    -2px -2px 0 #000,
                     2px -2px 0 #000,
                    -2px  2px 0 #000,
                     2px  2px 0 #000
                  `,
                  textAlign: 'center',
                }}
              >
                {option.description}
              </div>
            </button>
          );
        })}
      </div>

      <div className="speech-bubble" style={{ background: '#ffffe0', color: '#000', borderColor: '#ff0', marginTop: 32 }}>
        <strong>Important Notes:</strong>
        <ul style={{ fontSize: 12, color: '#000080', marginTop: 8, textAlign: 'left', listStyle: 'disc inside' }}>
          <li>Two ranks of the same intensity can be combined into one higher rank</li>
          <li>Higher ranks can be split into two lower ranks</li>
          <li>Keep enough ranks to cover all your character's abilities and powers</li>
          <li>You can only start with one ability/power at +1RS above campaign rank</li>
        </ul>
      </div>
    </div>
  );
};