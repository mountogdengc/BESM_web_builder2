import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface StepNavigationProps {
  currentStep: number;
  totalSteps: number;
  onNext: () => void;
  onPrev: () => void;
  onGoToStep: (step: number) => void;
  onStepChange?: (step: number) => void; // Optional for backward compatibility
  canProceed?: boolean;
}

const STEP_NAMES = [
  'Character Concept',
  'Stats', 
  'Templates',
  'Attributes',
  'Defects',
  'Skills',
  'Final Touches'
];

export const StepNavigation: React.FC<StepNavigationProps> = ({
  currentStep,
  totalSteps,
  onNext,
  onPrev,
  onGoToStep,
  onStepChange = onGoToStep, // Default to onGoToStep if not provided
  canProceed = true
}) => {
  return (
    <div className="step-navigation">
      <div className="step-progress">
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-2xl font-bold" style={{ fontFamily: "'Comic Sans MS', 'Comic Sans', cursive", color: 'black' }}>BESM 4th Edition Character Builder</h1>
          <div className="text-sm font-medium">
            Step {currentStep} of {totalSteps}
          </div>
        </div>
        
        {/* Progress Bar */}
        <div className="progress-container">
          <div 
            className="progress-bar"
            style={{ width: `${((currentStep - 1) / (totalSteps - 1)) * 100}%` }}
          />
        </div>

        {/* Step Indicators */}
        <div className="step-indicators">
          {STEP_NAMES.map((name, index) => {
            const stepNumber = index + 1;
            const isActive = stepNumber === currentStep;
            const isCompleted = stepNumber < currentStep;
            
            return (
              <button
                key={stepNumber}
                onClick={() => onStepChange(stepNumber)}
                className={`step-pill ${isActive ? 'active' : isCompleted ? 'completed' : ''}`}
              >
                <div className="step-number">
                  {stepNumber}
                </div>
                <span className="step-label">{name}</span>
              </button>
            );
          })}
        </div>

        {/* Mobile Step Name */}
        <div className="md:hidden text-center mb-4">
          <h2 className="text-lg font-semibold text-gray-900" style={{ fontFamily: "'Comic Sans MS', 'Comic Sans', cursive" }}>
            {STEP_NAMES[currentStep - 1]}
          </h2>
        </div>

        {/* Navigation Buttons */}
        <div className="nav-buttons">
          <button
            onClick={onPrev}
            disabled={currentStep === 1}
            className="nav-button prev-button"
          >
            <ChevronLeft className="icon" />
            <span>Previous</span>
          </button>

          <div className="step-title">
            {STEP_NAMES[currentStep - 1]}
          </div>

          <button
            onClick={onNext}
            disabled={currentStep === totalSteps || !canProceed}
            className="nav-button next-button"
          >
            <span>{currentStep === totalSteps ? 'Complete' : 'Next'}</span>
            <ChevronRight className="icon" />
          </button>
        </div>
      </div>
    </div>
  );
};