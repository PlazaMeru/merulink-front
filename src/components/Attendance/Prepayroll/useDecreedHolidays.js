import axios from 'axios';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ENV } from '../../../config/env';
import { useNotification } from '../../../context/NotificationContext';
import { apiErrorMessage } from '../../../utils/Attendance/punch-edit-utils.js';
import { fieldErrorsFrom, sortDecreedHolidays } from '../../../utils/Attendance/prepayroll-utils.js';

const ENDPOINT = 'decreed-holidays';

/**
 * Decreed non-working days (CRUD without update). Loads the list on mount, so it is meant to live
 * inside the modal that is mounted only while open. Mutations resolve to { ok, fieldErrors }.
 */
export function useDecreedHolidays() {
  const { showNotification } = useNotification();
  const [holidays, setHolidays] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  // showNotification is not stable across renders; read it from a ref so the callbacks are not recreated
  const notifyRef = useRef(showNotification);
  notifyRef.current = showNotification;

  const loadHolidays = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${ENV.API_BACK_URL}${ENDPOINT}`);
      setHolidays(sortDecreedHolidays(response.data.data ?? []));
    } catch (error) {
      notifyRef.current('Error al cargar los días decretados', apiErrorMessage(error), 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHolidays();
  }, [loadHolidays]);

  const mutate = useCallback(async (request, successMessage, errorTitle) => {
    setSaving(true);
    try {
      await request();
      notifyRef.current('Éxito', successMessage, 'success');
      await loadHolidays();
      return { ok: true, fieldErrors: {} };
    } catch (error) {
      const fieldErrors = fieldErrorsFrom(error);
      // Validation messages are shown next to the fields; anything else goes to a notification
      if (!Object.keys(fieldErrors).length) {
        notifyRef.current(errorTitle, apiErrorMessage(error), 'error');
      }
      return { ok: false, fieldErrors };
    } finally {
      setSaving(false);
    }
  }, [loadHolidays]);

  const createHoliday = useCallback(({ date, title }) => mutate(
    () => axios.post(`${ENV.API_BACK_URL}${ENDPOINT}`, { date, title }),
    'Día decretado registrado correctamente',
    'Error al registrar el día decretado',
  ), [mutate]);

  const deleteHoliday = useCallback((id) => mutate(
    () => axios.delete(`${ENV.API_BACK_URL}${ENDPOINT}/${id}`),
    'Día decretado eliminado correctamente',
    'Error al eliminar el día decretado',
  ), [mutate]);

  return { holidays, loading, saving, createHoliday, deleteHoliday };
}
