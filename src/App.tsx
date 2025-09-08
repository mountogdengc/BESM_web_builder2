import { ToastProvider } from './contexts/ToastContext';
import { PowProvider } from './components/PowEffect';
import { ExamplePowButton } from './components/ExamplePowButton';
import { CharacterBuilder } from './components/CharacterBuilder';

function App() {
  return (
    <ToastProvider>
      <PowProvider>
        <CharacterBuilder />
        {import.meta.env.DEV && <ExamplePowButton />}
      </PowProvider>
    </ToastProvider>
  );
}

export default App;