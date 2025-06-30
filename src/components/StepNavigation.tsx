import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface StepNavigationProps {
  currentStep: number;
  totalSteps: number;
  onNext: () => void;
  onPrev: () => void;
  onGoToStep: (step: number) => void;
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
  canProceed = true
}) => {
  return (
    <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Progress Bar */}
        <div className="py-4">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold text-gray-900" style={{ fontFamily: "'Comic Sans MS', 'Comic Sans', cursive" }}>BESM 4th Edition Character Builder</h1>
            <div className="text-sm text-gray-500">
              Step {currentStep} of {totalSteps}
            </div>
          </div>
          
          <div className="relative">
            <div className="overflow-hidden h-2 mb-4 text-xs flex rounded bg-gray-200">
              <div 
                style={{ width: `${(currentStep / totalSteps) * 100}%` }}
                className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-gradient-to-r from-blue-500 to-blue-600 transition-all duration-300"
              />
            </div>
          </div>

          {/* Step Indicators */}
          <div className="hidden md:block">
            <div className="grid grid-cols-7 gap-2 mb-4">
              {STEP_NAMES.map((name, index) => {
                const stepNumber = index + 1;
                const isActive = stepNumber === currentStep;
                const isCompleted = stepNumber < currentStep;
                
                return (
                  <button
                    key={stepNumber}
                    onClick={() => onGoToStep(stepNumber)}
                    className={`flex flex-col items-center space-y-2 p-2 rounded-lg transition-colors ${
                      isActive ? 'text-blue-600' : isCompleted ? 'text-green-600' : 'text-gray-400'
                    } hover:text-blue-700`}
                  >
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-colors ${
                      isActive 
                        ? 'bg-blue-600 border-blue-600 text-white' 
                        : isCompleted 
                          ? 'bg-green-600 border-green-600 text-white'
                          : 'bg-white border-gray-300 text-gray-500'
                    }`}>
                      {stepNumber}
                    </div>
                    <span className="text-xs font-medium text-center leading-tight">{name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mobile Step Name */}
          <div className="md:hidden text-center mb-4">
            <h2 className="text-lg font-semibold text-gray-900" style={{ fontFamily: "'Comic Sans MS', 'Comic Sans', cursive" }}>{STEP_NAMES[currentStep - 1]}</h2>
          </div>
        </div>

        {/* Navigation Buttons */}
        <div className="flex justify-between items-center pb-4">
          <button
            onClick={onPrev}
            disabled={currentStep === 1}
            className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous</span>
          </button>

          <div className="text-center">
            <h2 className="hidden md:block text-xl font-bold text-gray-900" style={{ fontFamily: "'Comic Sans MS', 'Comic Sans', cursive" }}>{STEP_NAMES[currentStep - 1]}</h2>
          </div>

          <button
            onClick={onNext}
            disabled={currentStep === totalSteps || !canProceed}
            className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <span>{currentStep === totalSteps ? 'Complete' : 'Next'}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};