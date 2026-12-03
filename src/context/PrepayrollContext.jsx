import axios from 'axios';
import { ENV } from '../config/env';
import { createContext, useContext, useState, useCallback, useRef } from 'react';
import { useNotification } from './NotificationContext';

const PrepayrollContext = createContext();

// eslint-disable-next-line react-refresh/only-export-components -- hook + provider juntos, como el resto de contextos
export const usePrepayroll = () => {
  return useContext(PrepayrollContext);
};

export const PrepayrollProvider = ({ children }) => {
  const { showNotification } = useNotification();
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  // Evita que una respuesta lenta de una semana anterior pise la más reciente
  const lastRequestRef = useRef(0);
  // showNotification no es estable entre renders; se lee desde una ref para no recrear el loader
  const notifyRef = useRef(showNotification);
  notifyRef.current = showNotification;

  const loadPrepayroll = useCallback(async ({ date, departmentId }) => {
    const requestId = ++lastRequestRef.current;
    setLoading(true);

    try {
      const params = { date };
      if (departmentId) params.department_id = departmentId;

      const response = await axios.get(`${ENV.API_BACK_URL}attendance/prepayroll`, { params });
      if (requestId === lastRequestRef.current) {
        setData(response.data.data);
      }
    } catch (error) {
      if (requestId === lastRequestRef.current) {
        setData(null);
        const message = error.response?.data?.message ?? error.message;
        notifyRef.current('Error al cargar la prenómina', message, 'error');
      }
    } finally {
      if (requestId === lastRequestRef.current) {
        setLoading(false);
      }
    }
  }, []);

  return (
    <PrepayrollContext.Provider value={{ data, loading, loadPrepayroll }}>
      {children}
    </PrepayrollContext.Provider>
  );
};
