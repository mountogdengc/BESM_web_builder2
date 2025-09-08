import { useContext } from 'react';
import { PowContext } from '../contexts/PowContext';

export const usePow = () => useContext(PowContext);
