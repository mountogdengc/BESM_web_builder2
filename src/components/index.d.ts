import React from 'react';
import type { BesmCharacter } from '../types/besm-character';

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
  character: BesmCharacter;
}
export const BesmCharacterSummary: React.FC<BesmCharacterSummaryProps>;

export type FooterProps = Record<string, never>;
export const Footer: React.FC<FooterProps>;
