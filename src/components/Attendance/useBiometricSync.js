import axios from 'axios';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ENV } from '../../config/env';
import { useNotification } from '../../context/NotificationContext';
import { apiErrorMessage } from '../../utils/Attendance/punch-edit-utils.js';
import { allSyncedSince } from '../../utils/Attendance/biometric-sync-utils.js';

const STATUS_ENDPOINT = 'attendance/sync-status';
const SYNC_ENDPOINT = 'attendance/sync';
const POLL_INTERVAL_MS = 5000;
const POLL_TIMEOUT_MS = 90000;

async function fetchSyncDevices() {
  const response = await axios.get(`${ENV.API_BACK_URL}${STATUS_ENDPOINT}`);
  return response.data.data?.devices ?? [];
}

/**
 * Last biometric sync and "sync now". The device pulls the request on its next heartbeat, so after
 * requesting a sync the status is polled until every device reports a full sync after the request.
 */
export function useBiometricSync({ onSynced } = {}) {
  const { showNotification } = useNotification();
  const [devices, setDevices] = useState(null);
  const [syncing, setSyncing] = useState(false);
  // showNotification and onSynced are not stable across renders; read them from refs
  const notifyRef = useRef(showNotification);
  const onSyncedRef = useRef(onSynced);
  const pollTimerRef = useRef(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    notifyRef.current = showNotification;
    onSyncedRef.current = onSynced;
  });

  useEffect(() => {
    mountedRef.current = true;
    fetchSyncDevices()
      .then((list) => {
        if (mountedRef.current) setDevices(list);
      })
      .catch(() => {
        // The status line is informative only; if it cannot be loaded it stays hidden
      });
    return () => {
      mountedRef.current = false;
      clearTimeout(pollTimerRef.current);
    };
  }, []);

  // Resolves after the interval; on unmount the timer is cleared and the pending wait is simply dropped
  const waitInterval = useCallback(() => new Promise((resolve) => {
    pollTimerRef.current = setTimeout(resolve, POLL_INTERVAL_MS);
  }), []);

  const pollUntilSynced = useCallback(async (requestedAt) => {
    const deadline = Date.now() + POLL_TIMEOUT_MS;

    while (Date.now() < deadline) {
      await waitInterval();
      if (!mountedRef.current) return;

      let list = null;
      try {
        list = await fetchSyncDevices();
      } catch {
        // A transient error does not stop the wait; the deadline still applies
      }
      if (!mountedRef.current) return;
      if (list) setDevices(list);

      if (allSyncedSince(list, requestedAt)) {
        setSyncing(false);
        notifyRef.current('Éxito', 'Sincronización completada correctamente', 'success');
        onSyncedRef.current?.();
        return;
      }
    }

    setSyncing(false);
    notifyRef.current(
      'Sincronización pendiente',
      'El equipo aún no responde; los marcajes llegarán en la próxima sincronización automática.',
      'error',
    );
  }, [waitInterval]);

  const syncNow = useCallback(async () => {
    setSyncing(true);
    try {
      const response = await axios.post(`${ENV.API_BACK_URL}${SYNC_ENDPOINT}`);
      const { requested_at: requestedAt, devices: list } = response.data.data;
      if (!mountedRef.current) return;
      setDevices(list ?? []);
      await pollUntilSynced(requestedAt);
    } catch (error) {
      if (!mountedRef.current) return;
      setSyncing(false);
      notifyRef.current('Error al sincronizar', apiErrorMessage(error), 'error');
    }
  }, [pollUntilSynced]);

  return { devices, syncing, syncNow };
}
