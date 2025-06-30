import React from 'react';

// CPDisplay declarations
export interface CPDisplayProps {
  available: number;
  total: number;
}
export const CPDisplay: React.FC<CPDisplayProps>;

// Other component declarations can be added here as needed
export interface StepNavigationProps {
  currentStep: number;
  totalSteps: number;
  onStepChange: (step: number) => void;
  canProceed: boolean;
}
export const StepNavigation: React.FC<StepNavigationProps>;

export interface BesmCharacterSummaryProps {
  character: any; // Replace with proper type if available
}
export const BesmCharacterSummary: React.FC<BesmCharacterSummaryProps>;

export interface FooterProps {}
export const Footer: React.FC<FooterProps>;
