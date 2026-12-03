import React from 'react';

// Other component declarations can be added here as needed
export interface StepNavigationProps {
  currentStep: number;
  totalSteps: number;
  onStepChange: (step: number) => void;
  canProceed: boolean;
}
export const StepNavigation: React.FC<StepNavigationProps>;

export type FooterProps = Record<string, never>;
export const Footer: React.FC<FooterProps>;
