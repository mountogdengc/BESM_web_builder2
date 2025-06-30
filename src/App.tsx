import { useBesmCharacterBuilder } from './hooks/useBesmCharacterBuilder';
import { StepNavigation } from './components/StepNavigation';
import { BesmCharacterSummary } from './components/BesmCharacterSummary';
import { Footer } from './components/Footer';
import { Step1CharacterConcept } from './components/besm-steps/Step1CharacterConcept';
import { Step2Stats } from './components/besm-steps/Step2Stats';
import { Step3Templates } from './components/besm-steps/Step3Templates';
import { Step4Attributes } from './components/besm-steps/Step4Attributes';
import { Step5Defects } from './components/besm-steps/Step5Defects';
import { Step6Skills } from './components/besm-steps/Step6Skills';
import { Step7FinalTouches } from './components/besm-steps/Step7FinalTouches';
import { CPDisplay } from './components/CPDisplay';

function App() {
  const {
    character,
    currentStep,
    updateCharacter,
    setCharacterPoints,
    updateStat,
    addAttribute,
    updateAttribute,
    removeAttribute,
    addDefect,
    updateDefect,
    removeDefect,
    applyClassTemplate,
    removeClassTemplate,
    nextStep,
    prevStep,
    goToStep,
    resetCharacter
  } = useBesmCharacterBuilder();

  const handleStatChange = (stat: 'body' | 'mind' | 'soul', value: number) => {
    updateStat(stat, value);
  };

  const handleClassTemplateChange = (template: any) => {
    if (template) {
      applyClassTemplate(template);
    } else {
      removeClassTemplate();
    }
  };

  const handleAttributeAdd = (attribute: any, level: number, customInputs?: any) => {
    addAttribute(attribute, level, customInputs);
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

  const handleAttributeUpdate = (index: number, level: number, customInputs?: any) => {
    updateAttribute(index, level, customInputs);
  };

  const handleAttributeRemove = (index: number) => {
    removeAttribute(index);
  };

  const handleDefectAdd = (defect: any, rank: number) => {
    addDefect(defect, rank);
  };

  const handleDefectUpdate = (index: number, rank: number) => {
    updateDefect(index, rank);
  };

  const handleDefectRemove = (index: number) => {
    removeDefect(index);
  };

  // Reset character with confirmation handled in Step7FinalTouches

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <Step1CharacterConcept
            character={character}
            onCharacterChange={updateCharacter}
            onCharacterPointsChange={setCharacterPoints}
          />
        );
      case 2:
        return (
          <Step2Stats
            character={character}
            onStatChange={handleStatChange}
          />
        );
      case 3:
        return (
          <Step3Templates
            character={character}
            onTemplateChange={handleClassTemplateChange}
          />
        );
      case 4:
        return (
          <Step4Attributes
            character={character}
            onAttributeAdd={handleAttributeAdd}
            onAttributeUpdate={handleAttributeUpdate}
            onAttributeRemove={handleAttributeRemove}
          />
        );
      case 5:
        return (
          <Step5Defects
            character={character}
            onDefectAdd={handleDefectAdd}
            onDefectUpdate={handleDefectUpdate}
            onDefectRemove={handleDefectRemove}
          />
        );
      case 6:
        return (
          <Step6Skills
            character={character}
            onCharacterChange={updateCharacter}
          />
        );
      case 7:
        return (
          <Step7FinalTouches
            character={character}
            onCharacterChange={updateCharacter}
            onExport={exportCharacter}
            onReset={resetCharacter}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="container">
      <header className="header">
        <h1 className="main-title sparkle-effect">BESM</h1>
        <p className="subtitle">Character Creation Studio</p>
      </header>

      <div className="manga-panel">
        <h2 className="panel-title">Character Origins</h2>
        <div className="thought-bubble">
          Welcome to the ultimate anime character creation experience! Design your perfect hero, villain, or anti-hero for Big Eyes Small Mouth adventures. Choose your archetype, distribute your stats, and craft your legendary backstory!
        </div>
        <StepNavigation
          currentStep={currentStep}
          totalSteps={7}
          onNext={nextStep}
          onPrev={prevStep}
          onGoToStep={goToStep}
          canProceed={true}
        />
      </div>

      <div className="manga-panel">
        {renderCurrentStep()}
      </div>

      <div className="manga-panel">
        <h2 className="panel-title">Character Summary & Power Levels</h2>
        <div className="stats-grid">
          <CPDisplay 
            available={character.availableCP} 
            total={character.totalCP}
          />
          <BesmCharacterSummary character={character} />
        </div>
      </div>

      <Footer />
    </div>
  );
}

export default App;