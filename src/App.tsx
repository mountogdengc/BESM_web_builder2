import { ToastProvider } from './contexts/ToastContext';
import { CharacterBuilder } from './components/CharacterBuilder';

function App() {
  return (
    <ToastProvider>
      <CharacterBuilder />
    </ToastProvider>
  );
}

export default App;