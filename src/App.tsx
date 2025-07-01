import { useBesmCharacterBuilder, ExtendedBesmCharacter, type CharacterStats } from './hooks/useBesmCharacterBuilder';
import type { BesmCharacter } from './types/besm-character';
import { StepNavigation } from './components/StepNavigation';
import { Footer } from './components/Footer';
import { Step1CharacterConcept } from './components/besm-steps/Step1CharacterConcept';
import { Step2Stats } from './components/besm-steps/Step2Stats';
import { Step3Templates } from './components/besm-steps/Step3Templates';
import { Step4Attributes } from './components/besm-steps/Step4Attributes';
import { Step5Defects } from './components/besm-steps/Step5Defects';
import { Step6Skills } from './components/besm-steps/Step6Skills';
import { Step7FinalTouches } from './components/besm-steps/Step7FinalTouches';

function App() {
  // Initialize the character builder
  // Define default character values that match ExtendedBesmCharacter
  const defaultCharacter: Partial<ExtendedBesmCharacter> = {
    name: '',
    description: '',
    level: 1,
    currentStep: 1,
    availableCP: 20,
    totalCP: 20,
    stats: {
      body: 5,
      mind: 5,
      soul: 5,
      health: 0,
      energyPoints: 0,
      attack: 0,
      defense: 0,
      damage: 0,
      armor: 0,
      experience: 0,
      movement: 0,
    },
    templates: {
      class: null,
      race: null,
      size: null,
    },
    characterClass: null,
    race: null,
    size: null,
    attributes: [],
    skills: [],
    defects: [],
    personality: '',
    appearance: '',
    background: '',
    notes: '',
  };

  const {
    character,
    currentStep,
    nextStep,
    prevStep,
    goToStep,
    updateCharacter,
    resetCharacter,
    addAttribute,
    updateAttribute,
    removeAttribute,
    addDefect,
    updateDefect,
    removeDefect,
    applyClassTemplate,
    removeClassTemplate,
    setCharacterPoints,
  } = useBesmCharacterBuilder(defaultCharacter);

  // Type guard to check if an object is a valid BesmCharacter update
  const isBesmCharacterUpdate = (updates: any): updates is Partial<BesmCharacter> => {
    // If stats are included, they must match the expected shape
    if (updates.stats) {
      const { stats } = updates;
      return (
        (stats.body === undefined || typeof stats.body === 'number') &&
        (stats.mind === undefined || typeof stats.mind === 'number') &&
        (stats.soul === undefined || typeof stats.soul === 'number')
      );
    }
    return true;
  };

  // Create a type-safe update function
  const safeUpdateCharacter = (updates: Partial<BesmCharacter>) => {
    if (!isBesmCharacterUpdate(updates)) {
      console.warn('Invalid character update:', updates);
      return;
    }
    
    // Create a new update object without the stats property
    const { stats, ...restUpdates } = updates;
    const extendedUpdates: Partial<ExtendedBesmCharacter> = { ...restUpdates };
    
    // If stats are being updated, handle them separately
    if (stats) {
      const currentStats = character.stats;
      
      // Create a new stats object with all required properties
      const updatedStats: CharacterStats = {
        // Preserve existing stats
        ...currentStats,
        // Update with new values if provided
        body: stats.body ?? currentStats.body,
        mind: stats.mind ?? currentStats.mind,
        soul: stats.soul ?? currentStats.soul,
        // Ensure all required stats have default values if missing
        health: currentStats.health ?? 0,
        energyPoints: currentStats.energyPoints ?? 0,
        attack: currentStats.attack ?? 0,
        defense: currentStats.defense ?? 0,
        damage: currentStats.damage ?? 0,
        armor: currentStats.armor ?? 0,
        experience: currentStats.experience ?? 0,
        movement: currentStats.movement ?? 0
      };
      
      // Add the stats to the updates
      extendedUpdates.stats = updatedStats;
    }
    
    // Apply the updates
    updateCharacter(extendedUpdates);
  };

  // Create a base character object with all required properties from BesmCharacter
  const baseCharacter: BesmCharacter = {
    name: character.name || '',
    identity: character.identity || '',
    description: character.description || '',
    totalCP: character.totalCP || 0,
    availableCP: character.availableCP || 0,
    stats: {
      body: character.stats.body,
      mind: character.stats.mind,
      soul: character.stats.soul
    },
    attributes: [],
    skills: [], // Initialize with empty array, will be populated by the hook
    defects: [],
    notes: character.notes || '',
    templates: {
      race: null,
      class: null,
      size: null
    },
    totalPointsSpent: 0,
    characterClass: null,
    derivedValues: {
      healthPoints: 0,
      energyPoints: 0,
      attackCombatValue: 0,
      defenseCombatValue: 0,
      damage: 0,
      armorRating: 0
    }
  };


  const handleStatChange = (stat: 'body' | 'mind' | 'soul', value: number) => {
    // Update the stat using the safe update function
    safeUpdateCharacter({
      stats: {
        ...character.stats,
        [stat]: value
      }
    });
  };

  const handleClassTemplateChange = (template: any) => {
    if (template) {
      applyClassTemplate(template);
    } else {
      removeClassTemplate();
    }
  };

  // Type guard to check if an object has stats property - keeping for future use
  // const hasStats = (obj: any): obj is { stats: any } => {
  //   return obj && typeof obj === 'object' && 'stats' in obj;
  // };

  const handleAttributeAdd = (attribute: any, level: number) => {
    addAttribute(attribute, level);
  };
  
  // Export character as JSON file
  const exportCharacter = () => {
    const dataStr = JSON.stringify(character, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `${character.name || 'character'}_besm4e.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const handleAttributeUpdate = (id: string, updates: { level: number; customInputs?: Record<string, any> }) => {
    updateAttribute(id, updates);
  };

  const handleAttributeRemove = (id: string) => {
    removeAttribute(id);
  };

  const handleDefectAdd = (defect: any, level: number) => {
    // Type assertion to match expected type
    addDefect(defect as any, level);
  };

  const handleDefectUpdate = (index: number, rank: number) => {
    // Convert index to string if needed by the hook
    updateDefect(index.toString(), { level: rank });
  };

  const handleDefectRemove = (index: number) => {
    // Convert index to string if needed by the hook
    removeDefect(index.toString());
  };

  // Reset character with confirmation handled in Step7FinalTouches

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <Step1CharacterConcept
            character={baseCharacter}
            onCharacterChange={safeUpdateCharacter}
            onCharacterPointsChange={setCharacterPoints}
          />
        );
      case 2:
        return (
          <Step2Stats 
            character={{
              stats: character.stats,
              availableCP: character.availableCP || 0,
              totalCP: character.totalCP || 0
            }}
            onStatChange={handleStatChange} 
          />
        );
      case 3:
        return (
          <Step3Templates
            character={baseCharacter}
            onClassTemplateChange={handleClassTemplateChange}
            onRaceTemplateChange={() => {}}
            onSizeTemplateChange={() => {}}
          />
        );
      case 4:
        return (
          <Step4Attributes
            character={baseCharacter}
            onAttributeAdd={handleAttributeAdd}
            onAttributeUpdate={handleAttributeUpdate}
            onAttributeRemove={handleAttributeRemove}
          />
        );
      case 5:
        return (
          <Step5Defects
            character={baseCharacter}
            onDefectAdd={handleDefectAdd}
            onDefectUpdate={handleDefectUpdate}
            onDefectRemove={handleDefectRemove}
          />
        );
      case 6:
        return (
          <Step6Skills
            character={baseCharacter}
            onCharacterChange={safeUpdateCharacter}
          />
        );
      case 7:
        return (
          <Step7FinalTouches
            character={baseCharacter}
            onCharacterChange={safeUpdateCharacter}
            onExport={exportCharacter}
            onReset={resetCharacter}
          />
        );
      default:
        return <div>Invalid step</div>;
    }
  };

  return (
    <div className="container">
      <header className="header">
        <h1 className="text-2xl font-bold text-gray-900" style={{ fontFamily: "'Comic Sans MS', 'Comic Sans', cursive" }}>BESM 4th Edition Character Builder</h1>
        <p className="subtitle">CHARACTER BUILDER</p>
      </header>

      <div className="comic-panel">
        <h2 className="panel-title" style={{ fontFamily: "'Comic Sans MS', 'Comic Sans', cursive" }}>CHARACTER CREATION</h2>
        <div className="speech-bubble">
          Welcome to the BESM 4th Edition Character Builder! Create your anime-inspired character by allocating Character Points to Stats, Attributes, and more.
        </div>
        <StepNavigation
          currentStep={currentStep}
          totalSteps={7}
          onNext={nextStep}
          onPrev={prevStep}
          onGoToStep={goToStep}
          onStepChange={goToStep}
          canProceed={true}
        />
      </div>

      <div className="step-content">
        {renderCurrentStep()}
      </div>

      <div className="comic-panel">
        <h2 className="panel-title" style={{ fontFamily: "'Comic Sans MS', 'Comic Sans', cursive" }}>CHARACTER SUMMARY & POINTS</h2>
        <div className="app">
          <header className="app-header">
            <h1>BESM Character Builder</h1>
            <div className="cp-display">
              CP: {character.availableCP} / {character.totalCP}
            </div>
          </header>
        </div>
      </div>

      <Footer />
    </div>
  );
}

export default App;