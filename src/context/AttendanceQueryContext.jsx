import axios from 'axios';
import { ENV } from '../config/env';
import { createContext, useContext, useState, useCallback, useRef } from 'react';
import { useNotification } from './NotificationContext';

const AttendanceQueryContext = createContext();

// eslint-disable-next-line react-refresh/only-export-components -- hook + provider together, like the other contexts
export const useAttendanceQuery = () => {
  return useContext(AttendanceQueryContext);
};

export const AttendanceQueryProvider = ({ children }) => {
  const { showNotification } = useNotification();
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  // Keeps a slow response for an older filter from overwriting the latest one
  const lastRequestRef = useRef(0);
  // showNotification is not stable across renders; read it from a ref so the loader is not recreated
  const notifyRef = useRef(showNotification);
  notifyRef.current = showNotification;

  const loadPunches = useCallback(async ({ start, end, departmentId }) => {
    const requestId = ++lastRequestRef.current;
    setLoading(true);

    try {
      const params = { start, end };
      if (departmentId) params.department_id = departmentId;

      const response = await axios.get(`${ENV.API_BACK_URL}attendance/punches`, { params });
      if (requestId === lastRequestRef.current) {
        setData(response.data.data);
      }
    } catch (error) {
      if (requestId === lastRequestRef.current) {
        setData(null);
        const message = error.response?.data?.message ?? error.message;
        notifyRef.current('Error al consultar la asistencia', message, 'error');
      }
    } finally {
      if (requestId === lastRequestRef.current) {
        setLoading(false);
      }
    }
  }, []);

  return (
    <AttendanceQueryContext.Provider value={{ data, loading, loadPunches }}>
      {children}
    </AttendanceQueryContext.Provider>
  );
};
