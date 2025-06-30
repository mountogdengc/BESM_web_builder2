import React, { useState, useRef } from 'react';
import { Character } from '../types/character';
import { RANK_VALUES } from '../data/gameData';
import { Upload, Camera, Move, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';

const FASERIPD = [
  { key: 'fighting', label: 'F' },
  { key: 'agility', label: 'A' },
  { key: 'strength', label: 'S' },
  { key: 'endurance', label: 'E' },
  { key: 'reason', label: 'R' },
  { key: 'intuition', label: 'I' },
  { key: 'psyche', label: 'P' },
  { key: 'dynamic', label: 'D' },
];

const RANK_LABELS: Record<string, string> = {
  PR04: 'PR', TY06: 'TY', GD10: 'GD', EX20: 'EX', RM30: 'RM', IN40: 'IN', AM50: 'AM', MG75: 'MG', UN100: 'UN', AS150: 'AS', LG200: 'LG', WN500: 'WN', DV1000: 'DV', GL3000: 'GL', CZ5000: 'CZ'
};

const CAMPAIGN_LIMITS: Record<string, string> = {
  street: 'RM30',
  mid: 'AM50',
  world: 'UN100',
  godlike: 'DV1000',
};

const SUPER_EMOJIS = ['🦸', '🦸‍♂️', '🦸‍♀️', '🦹', '🦹‍♂️', '🦹‍♀️'];
function getRandomEmoji(name: string) {
  let code = 0;
  for (let i = 0; i < name.length; i++) code += name.charCodeAt(i);
  return SUPER_EMOJIS[code % SUPER_EMOJIS.length];
}

function getRankScale(campaignRank: Character['campaignRank']) {
  const limit = CAMPAIGN_LIMITS[campaignRank];
  const idx = RANK_VALUES.indexOf(limit);
  return RANK_VALUES.slice(1, idx + 2); // PR04 up to +1RS
}

function getRankIndex(rank: string, scale: string[]) {
  return scale.indexOf(rank);
}

// Define the color stops for each rank
const RANK_GRADIENTS: Record<string, string[]> = {
  PR04: ['#e5e7eb', '#bbf7d0'], // gray to light green
  TY06: ['#e5e7eb', '#bbf7d0', '#6ee7b7'], // gray to light green to lime
  GD10: ['#e5e7eb', '#bbf7d0', '#6ee7b7', '#15803d'], // gray to light green to lime to forest green
  EX20: ['#e5e7eb', '#bbf7d0', '#6ee7b7', '#15803d', '#ffd700'], // + gold
  RM30: ['#e5e7eb', '#bbf7d0', '#6ee7b7', '#15803d', '#ffd700', '#f59e42'], // + orange
  IN40: ['#e5e7eb', '#bbf7d0', '#6ee7b7', '#15803d', '#ffd700', '#f59e42', '#ff4500'], // + orange red
  AM50: ['#e5e7eb', '#bbf7d0', '#6ee7b7', '#15803d', '#ffd700', '#f59e42', '#ff4500', '#dc2626'], // + red
  MG75: ['#e5e7eb', '#bbf7d0', '#6ee7b7', '#15803d', '#ffd700', '#f59e42', '#ff4500', '#dc2626', '#a21caf'], // + purple
  UN100: ['#e5e7eb', '#bbf7d0', '#6ee7b7', '#15803d', '#ffd700', '#f59e42', '#ff4500', '#dc2626', '#a21caf', '#0ea5e9'], // + blue
  AS150: ['#e5e7eb', '#bbf7d0', '#6ee7b7', '#15803d', '#ffd700', '#f59e42', '#ff4500', '#dc2626', '#a21caf', '#0ea5e9', '#f472b6'], // + pink
  LG200: ['#e5e7eb', '#bbf7d0', '#6ee7b7', '#15803d', '#ffd700', '#f59e42', '#ff4500', '#dc2626', '#a21caf', '#0ea5e9', '#f472b6', '#000'], // + black
  WN500: ['#e5e7eb', '#bbf7d0', '#6ee7b7', '#15803d', '#ffd700', '#f59e42', '#ff4500', '#dc2626', '#a21caf', '#0ea5e9', '#f472b6', '#000'],
  DV1000: ['#e5e7eb', '#bbf7d0', '#6ee7b7', '#15803d', '#ffd700', '#f59e42', '#ff4500', '#dc2626', '#a21caf', '#0ea5e9', '#f472b6', '#000'],
  GL3000: ['#e5e7eb', '#bbf7d0', '#6ee7b7', '#15803d', '#ffd700', '#f59e42', '#ff4500', '#dc2626', '#a21caf', '#0ea5e9', '#f472b6', '#000'],
  CZ5000: ['#e5e7eb', '#bbf7d0', '#6ee7b7', '#15803d', '#ffd700', '#f59e42', '#ff4500', '#dc2626', '#a21caf', '#0ea5e9', '#f472b6', '#000'],
};

// Helper to get the gradient for a given rank
function getBarGradient(rank: string) {
  const stops = RANK_GRADIENTS[rank] || RANK_GRADIENTS['PR04'];
  const percentStep = 100 / (stops.length - 1);
  const colorStops = stops.map((color, i) => `${color} ${i * percentStep}%`).join(', ');
  return `linear-gradient(90deg, ${colorStops})`;
}

interface PortraitSettings {
  scale: number;
  translateX: number;
  translateY: number;
}

export const CharacterCard: React.FC<{ character: Character }> = ({ character }) => {
  const [customPortrait, setCustomPortrait] = useState<string | null>(null);
  const [showPortraitEditor, setShowPortraitEditor] = useState(false);
  const [portraitSettings, setPortraitSettings] = useState<PortraitSettings>({
    scale: 1,
    translateX: 0,
    translateY: 0
  });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const scale = getRankScale(character.campaignRank);
  const portraitEmoji = getRandomEmoji(character.name || 'Hero');
  const [confirmedPortrait, setConfirmedPortrait] = useState<string | null>(null);

  // Helper to get the fill percent for a stat
  function getBarPercent(rank: string) {
    const idx = scale.indexOf(rank);
    return idx === -1 ? 0 : ((idx + 1) / scale.length) * 100;
  }

  const handlePortraitClick = () => {
    if (customPortrait) {
      setShowPortraitEditor(true);
    } else {
      fileInputRef.current?.click();
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setCustomPortrait(e.target?.result as string);
        setPortraitSettings({ scale: 1, translateX: 0, translateY: 0 });
        setShowPortraitEditor(true);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!showPortraitEditor) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - portraitSettings.translateX, y: e.clientY - portraitSettings.translateY });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !showPortraitEditor) return;
    const newTranslateX = e.clientX - dragStart.x;
    const newTranslateY = e.clientY - dragStart.y;
    setPortraitSettings(prev => ({
      ...prev,
      translateX: newTranslateX,
      translateY: newTranslateY
    }));
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleZoomIn = () => {
    setPortraitSettings(prev => ({
      ...prev,
      scale: Math.min(prev.scale + 0.1, 3)
    }));
  };

  const handleZoomOut = () => {
    setPortraitSettings(prev => ({
      ...prev,
      scale: Math.max(prev.scale - 0.1, 0.3)
    }));
  };

  const handleReset = () => {
    setPortraitSettings({ scale: 1, translateX: 0, translateY: 0 });
  };

  const portraitSrc = confirmedPortrait || '/heropic.png';

  return (
    <>
      <div
        className="comic-panel"
        style={{
          maxWidth: 900,
          minHeight: 420,
          margin: '0 auto',
          padding: 0,
          background: 'repeating-linear-gradient(135deg, #fff 0 8px, #f3f3f3 8px 16px)',
          border: '6px solid #000',
          boxShadow: '8px 8px 0 #ff0, 12px 12px 0 #000',
          position: 'relative',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'row',
          borderRadius: 16,
        }}
      >
        {/* Left: Portrait and details */}
        <div style={{ width: 240, padding: 24, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start' }}>
          {/* Header */}
          <div style={{
            background: '#ffff00',
            border: '4px solid #000',
            borderRadius: 12,
            boxShadow: '4px 4px 0 #ff0000',
            padding: '6px 24px',
            fontFamily: 'Bangers, cursive',
            fontSize: 32,
            color: '#ff0000',
            letterSpacing: 2,
            textShadow: '2px 2px 0 #000, 4px 4px 0 #fff',
            minWidth: 180,
            textAlign: 'center',
            marginBottom: 16,
          }}>
            {(character.name || 'Unnamed Hero').toUpperCase()}
          </div>
          
          {/* Portrait - now wider and clickable */}
          <div 
            onClick={handlePortraitClick}
            style={{
              width: 180, // Made wider to match Hero Name section
              height: 180, // Made taller to maintain aspect ratio
              background: '#b6e3b6',
              border: '5px solid #000',
              borderRadius: 16,
              marginBottom: 12,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
              boxShadow: '2px 2px 0 #000',
              cursor: 'pointer',
              position: 'relative',
              transition: 'transform 0.2s ease-in-out',
            }}
            onMouseEnter={(e) => {
              if (!showPortraitEditor) {
                e.currentTarget.style.transform = 'scale(1.02)';
              }
            }}
            onMouseLeave={(e) => {
              if (!showPortraitEditor) {
                e.currentTarget.style.transform = 'scale(1)';
              }
            }}
          >
            <img
              src={portraitSrc}
              alt="Hero portrait"
              style={{ 
                width: '100%', 
                height: '100%', 
                objectFit: 'cover', 
                display: 'block',
                transform: confirmedPortrait ?
                  `scale(${portraitSettings.scale}) translate(${portraitSettings.translateX}px, ${portraitSettings.translateY}px)` :
                  undefined,
                transition: isDragging ? 'none' : 'transform 0.1s ease-out',
                cursor: showPortraitEditor ? 'grab' : 'pointer',
              }}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
            />
            
            {/* Upload overlay */}
            {!customPortrait && (
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: 'rgba(0, 0, 0, 0.7)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                opacity: 0,
                transition: 'opacity 0.2s ease-in-out',
                pointerEvents: 'none',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.opacity = '1';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.opacity = '0';
              }}
              >
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  color: 'white',
                  fontFamily: 'Press Start 2P, monospace',
                  fontSize: 12,
                }}>
                  <Camera style={{ width: 24, height: 24, marginBottom: 4 }} />
                  <span>Click to upload</span>
                </div>
              </div>
            )}

            {/* Edit overlay for custom portraits */}
            {customPortrait && (
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: 'rgba(0, 0, 0, 0.7)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                opacity: 0,
                transition: 'opacity 0.2s ease-in-out',
                pointerEvents: 'none',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.opacity = '1';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.opacity = '0';
              }}
              >
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  color: 'white',
                  fontFamily: 'Press Start 2P, monospace',
                  fontSize: 12,
                }}>
                  <Move style={{ width: 24, height: 24, marginBottom: 4 }} />
                  <span>Click to edit</span>
                </div>
              </div>
            )}
          </div>

          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            style={{ display: 'none' }}
          />
          
          {/* Real Name */}
          <div style={{ background: '#ff0000', color: '#fff', borderRadius: 6, padding: '4px 12px', fontWeight: 'bold', fontSize: 15, marginBottom: 4 }}>
            Real Name:
          </div>
          <div style={{ background: '#fff', color: '#000', borderRadius: 6, padding: '2px 10px', fontWeight: 600, fontSize: 15, marginBottom: 8 }}>
            {character.identity || 'Unknown'}
          </div>
          {/* Details */}
          <div style={{ fontFamily: 'Press Start 2P, monospace', fontSize: 12, color: '#222', marginBottom: 6, lineHeight: 1.3, wordBreak: 'break-word', textAlign: 'center' }}>
            <b>Campaign:</b> {character.campaignRank.charAt(0).toUpperCase() + character.campaignRank.slice(1)}<br />
            {character.origin && <><b>Origin:</b> {character.origin.name}<br /></>}
            {character.height && <><b>Height:</b> {character.height}<br /></>}
            {character.weight && <><b>Weight:</b> {character.weight}<br /></>}
            {character.gender && <><b>Gender:</b> {character.gender}<br /></>}
            {character.age && <><b>Age:</b> {character.age}<br /></>}
          </div>
        </div>
        {/* Right: Bio, Power Ratings, Did You Know */}
        <div style={{ flex: 1, padding: '32px 32px 24px 0', display: 'flex', flexDirection: 'column', justifyContent: 'flex-start' }}>
          {/* Bio/Background */}
          <div style={{
            fontFamily: 'Press Start 2P, monospace',
            fontSize: 13,
            color: '#222',
            background: '#fff',
            border: '2px solid #ff0000',
            borderRadius: 8,
            minHeight: 70,
            padding: 10,
            marginBottom: 16,
            lineHeight: 1.4,
            wordBreak: 'break-word',
            boxShadow: '2px 2px 0 #ff0',
          }}>
            {character.description || character.origin?.description || 'No background available.'}
          </div>
          {/* Power Ratings */}
          <div style={{ fontFamily: 'Press Start 2P, monospace', fontSize: 15, color: '#ff0000', letterSpacing: 2, marginBottom: 2, fontWeight: 700 }}>POWER RATINGS</div>
          {/* Rank labels row */}
          <div style={{ display: 'flex', flexDirection: 'row', marginBottom: 4, marginLeft: 32 }}>
            {scale.map(rank => (
              <div key={rank} style={{ flex: 1, textAlign: 'center', fontSize: 13, fontWeight: 700, color: '#222', fontFamily: 'Press Start 2P, monospace' }}>
                {RANK_LABELS[rank]}
              </div>
            ))}
          </div>
          {/* Power bars */}
          <div style={{ display: 'grid', gridTemplateColumns: '24px 1fr', gap: 6, marginBottom: 12 }}>
            {FASERIPD.map(stat => {
              const value = character.abilities[stat.key as keyof typeof character.abilities];
              const percent = getBarPercent(value);
              const barGradient = getBarGradient(value);
              return (
                <React.Fragment key={stat.key}>
                  <div style={{ color: '#ff0000', fontWeight: 900, fontSize: 18, textAlign: 'center', fontFamily: 'Press Start 2P, monospace', letterSpacing: 1, lineHeight: '24px' }}>{stat.label}</div>
                  <div style={{ position: 'relative', height: 24, background: '#eee', border: '2px solid #000', borderRadius: 8, overflow: 'hidden', display: 'flex', alignItems: 'center' }}>
                    <div style={{
                      position: 'absolute',
                      left: 0,
                      top: 0,
                      height: '100%',
                      width: `${percent}%`,
                      background: barGradient,
                      borderRadius: 8,
                      transition: 'width 0.3s',
                    }} />
                    <div style={{ position: 'relative', zIndex: 1, width: '100%', textAlign: 'right', paddingRight: 8, fontWeight: 700, fontSize: 13, color: '#222', fontFamily: 'Press Start 2P, monospace' }}>
                      {RANK_LABELS[value]}
                    </div>
                  </div>
                </React.Fragment>
              );
            })}
          </div>
          {/* Did You Know? */}
          {character.notes && (
            <div style={{
              background: '#ffff80',
              color: '#b80000',
              border: '3px solid #ff0000',
              borderRadius: 10,
              padding: '10px 18px',
              fontWeight: 700,
              fontSize: 14,
              marginTop: 18,
              fontFamily: 'Press Start 2P, monospace',
              boxShadow: '2px 2px 0 #ff0',
            }}>
              <span style={{ color: '#ff0000', fontWeight: 900 }}>Did You Know?</span> {character.notes.split('\n')[0]}
            </div>
          )}
        </div>
      </div>

      {/* Portrait Editor Modal */}
      {showPortraitEditor && customPortrait && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-900">Edit Portrait</h3>
              <button
                onClick={() => setShowPortraitEditor(false)}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ×
              </button>
            </div>
            
            <div className="mb-4">
              <p className="text-gray-600 mb-4">
                Drag the image to position it, and use the zoom controls to resize it. The image will be cropped to fit the portrait area.
              </p>
              
              {/* Preview area */}
              <div className="border-2 border-gray-300 rounded-lg p-4 bg-gray-50 mb-4">
                <div className="text-sm text-gray-600 mb-2">Preview:</div>
                <div style={{
                  width: 180,
                  height: 180,
                  background: '#b6e3b6',
                  border: '3px solid #000',
                  borderRadius: 12,
                  overflow: 'hidden',
                  margin: '0 auto',
                  position: 'relative',
                }}>
                  <img
                    src={customPortrait}
                    alt="Portrait preview"
                    style={{ 
                      width: '100%', 
                      height: '100%', 
                      objectFit: 'cover',
                      transform: `scale(${portraitSettings.scale}) translate(${portraitSettings.translateX}px, ${portraitSettings.translateY}px)`,
                      transition: isDragging ? 'none' : 'transform 0.1s ease-out',
                      cursor: 'grab',
                    }}
                    onMouseDown={handleMouseDown}
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUp}
                    onMouseLeave={handleMouseUp}
                  />
                </div>
              </div>
              
              {/* Controls */}
              <div className="flex items-center justify-center space-x-4">
                <button
                  onClick={handleZoomOut}
                  className="flex items-center space-x-2 px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                >
                  <ZoomOut className="w-4 h-4" />
                  <span>Zoom Out</span>
                </button>
                
                <button
                  onClick={handleReset}
                  className="flex items-center space-x-2 px-3 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Reset</span>
                </button>
                
                <button
                  onClick={handleZoomIn}
                  className="flex items-center space-x-2 px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                >
                  <ZoomIn className="w-4 h-4" />
                  <span>Zoom In</span>
                </button>
              </div>
              
              <div className="text-center text-sm text-gray-500 mt-2">
                Scale: {portraitSettings.scale.toFixed(1)}x | 
                Position: ({portraitSettings.translateX.toFixed(0)}, {portraitSettings.translateY.toFixed(0)})
              </div>
            </div>
            
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => {
                  setCustomPortrait(null);
                  setPortraitSettings({ scale: 1, translateX: 0, translateY: 0 });
                  setShowPortraitEditor(false);
                }}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
              >
                Remove Portrait
              </button>
              <button
                onClick={() => {
                  setConfirmedPortrait(customPortrait);
                  setShowPortraitEditor(false);
                }}
                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}; 