import axios from 'axios';
import { ENV } from '../config/env';
import { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';
import { useNotification } from './NotificationContext';
import { apiErrorMessage } from '../utils/Attendance/punch-edit-utils.js';

const AttendanceEditContext = createContext();

// eslint-disable-next-line react-refresh/only-export-components -- hook + provider together, like the other contexts
export const useAttendanceEdit = () => {
  return useContext(AttendanceEditContext);
};

export const AttendanceEditProvider = ({ children }) => {
  const { showNotification } = useNotification();
  const [employees, setEmployees] = useState([]);
  const [loadingEmployees, setLoadingEmployees] = useState(false);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  // Keeps a slow response for an older employee/date from overwriting the latest one
  const lastRequestRef = useRef(0);
  // showNotification is not stable across renders; read it from a ref so the callbacks are not recreated
  const notifyRef = useRef(showNotification);
  notifyRef.current = showNotification;

  // Light, already ordered picker list; loaded once and filtered by department on the client
  useEffect(() => {
    let cancelled = false;
    setLoadingEmployees(true);

    axios.get(`${ENV.API_BACK_URL}attendance/employees`)
      .then((response) => {
        if (!cancelled) setEmployees(response.data.data ?? []);
      })
      .catch((error) => {
        if (!cancelled) notifyRef.current('Error al cargar los empleados', apiErrorMessage(error), 'error');
      })
      .finally(() => {
        if (!cancelled) setLoadingEmployees(false);
      });

    return () => { cancelled = true; };
  }, []);

  const loadDay = useCallback(async ({ employeeId, date }) => {
    const requestId = ++lastRequestRef.current;

    if (!employeeId || !date) {
      setData(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const response = await axios.get(
        `${ENV.API_BACK_URL}attendance/employees/${employeeId}/punches`,
        { params: { date } },
      );
      if (requestId === lastRequestRef.current) {
        setData(response.data.data);
      }
    } catch (error) {
      if (requestId === lastRequestRef.current) {
        setData(null);
        notifyRef.current('Error al consultar los marcajes', apiErrorMessage(error), 'error');
      }
    } finally {
      if (requestId === lastRequestRef.current) {
        setLoading(false);
      }
    }
  }, []);

  // Runs one mutation; returns true on success so the caller can close its modal and reload the day
  const submit = useCallback(async (request, successMessage, errorTitle) => {
    setSaving(true);
    try {
      await request();
      notifyRef.current('Éxito', successMessage, 'success');
      return true;
    } catch (error) {
      notifyRef.current(errorTitle, apiErrorMessage(error), 'error');
      return false;
    } finally {
      setSaving(false);
    }
  }, []);

  const createPunch = useCallback(({ employeeId, punchedAt, reason }) => submit(
    () => axios.post(`${ENV.API_BACK_URL}attendance/punches/manual`, {
      employee_id: employeeId,
      punched_at: punchedAt,
      reason,
    }),
    'Marcaje agregado correctamente',
    'Error al agregar el marcaje',
  ), [submit]);

  const correctPunch = useCallback(({ punchId, punchedAt, reason }) => submit(
    () => axios.patch(`${ENV.API_BACK_URL}attendance/punches/${punchId}`, { punched_at: punchedAt, reason }),
    'Marcaje corregido correctamente',
    'Error al corregir el marcaje',
  ), [submit]);

  const voidPunch = useCallback(({ punchId, reason }) => submit(
    () => axios.post(`${ENV.API_BACK_URL}attendance/punches/${punchId}/void`, { reason }),
    'Marcaje anulado correctamente',
    'Error al anular el marcaje',
  ), [submit]);

  return (
    <AttendanceEditContext.Provider
      value={{
        employees,
        loadingEmployees,
        data,
        loading,
        saving,
        loadDay,
        createPunch,
        correctPunch,
        voidPunch,
      }}
    >
      {children}
    </AttendanceEditContext.Provider>
  );
};
