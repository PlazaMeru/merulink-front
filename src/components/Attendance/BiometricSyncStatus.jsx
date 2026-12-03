import { RefreshCw } from 'lucide-react';
import { useBiometricSync } from './useBiometricSync';
import {
  formatSyncDateTime,
  oldestLastSync,
  syncDevicesTooltip,
} from '../../utils/Attendance/biometric-sync-utils.js';

/**
 * Last biometric sync time plus a "Sincronizar ahora" button. `onSynced` reloads the host screen
 * once the devices report a sync newer than the request.
 */
export default function BiometricSyncStatus({ onSynced }) {
  const { devices, syncing, syncNow } = useBiometricSync({ onSynced });

  // Still loading the first status
  if (devices === null) return null;

  if (!devices.length) {
    return <p className="text-sm text-gray-300">Sin equipos biométricos registrados</p>;
  }

  const lastSync = oldestLastSync(devices);

  return (
    <div className="flex items-center gap-3 text-sm">
      <span className="text-gray-300" title={syncDevicesTooltip(devices)}>
        Última sincronización:{' '}
        <span className="font-semibold tabular-nums text-gray-100">
          {lastSync ? formatSyncDateTime(lastSync) : 'sin registro'}
        </span>
      </span>
      <button
        type="button"
        className="flex items-center gap-2 px-3 py-2 rounded border border-white/10 hover:bg-white/10 transition-colors disabled:opacity-50"
        onClick={syncNow}
        disabled={syncing}
      >
        <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
        {syncing ? 'Sincronizando…' : 'Sincronizar ahora'}
      </button>
    </div>
  );
}
