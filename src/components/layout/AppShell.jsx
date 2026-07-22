import { useMode } from '../../context/ModeContext';
import FieldLayout from './FieldLayout';
import LabLayout from './LabLayout';
import OfflineIndicator from '../shared/OfflineIndicator';
import InstallPrompt from '../shared/InstallPrompt';

/**
 * AppShell – Wrapper der basierend auf dem Modus
 * das richtige Layout rendert.
 */
export default function AppShell() {
  const { isField } = useMode();

  return (
    <>
      {isField ? <FieldLayout /> : <LabLayout />}
      <OfflineIndicator />
      <InstallPrompt />
    </>
  );
}
