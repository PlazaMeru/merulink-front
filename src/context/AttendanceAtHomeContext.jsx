import axios from 'axios';
import { ENV } from '../config/env';
import { createContext, useContext, useState, useCallback, useRef } from 'react';
import { useNotification } from './NotificationContext';

const AttendanceAtHomeContext = createContext();

// eslint-disable-next-line react-refresh/only-export-components -- hook + provider together, like the other contexts
export const useAttendanceAtHome = () => {
  return useContext(AttendanceAtHomeContext);
};

export const AttendanceAtHomeProvider = ({ children }) => {
  const { showNotification } = useNotification();
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  // Keeps a slow response for an older filter from overwriting the latest one
  const lastRequestRef = useRef(0);
  // showNotification is not stable across renders; read it from a ref so the loader is not recreated
  const notifyRef = useRef(showNotification);
  notifyRef.current = showNotification;

  const loadSnapshot = useCallback(async ({ departmentId }) => {
    const requestId = ++lastRequestRef.current;
    setLoading(true);

    try {
      const params = {};
      if (departmentId) params.department_id = departmentId;

      const response = await axios.get(`${ENV.API_BACK_URL}attendance/at-home`, { params });
      if (requestId === lastRequestRef.current) {
        setData(response.data.data);
      }
    } catch (error) {
      if (requestId === lastRequestRef.current) {
        setData(null);
        const message = error.response?.data?.message ?? error.message;
        notifyRef.current('Error al consultar el personal en instalaciones', message, 'error');
      }
    } finally {
      if (requestId === lastRequestRef.current) {
        setLoading(false);
      }
    }
  }, []);

  return (
    <AttendanceAtHomeContext.Provider value={{ data, loading, loadSnapshot }}>
      {children}
    </AttendanceAtHomeContext.Provider>
  );
};
