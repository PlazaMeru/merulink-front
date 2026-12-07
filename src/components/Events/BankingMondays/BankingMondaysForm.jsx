import { useState, useMemo, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useEvents } from '../../../context/EventContext';

import { generateMondays } from '../../../utils/date-utils';
import { bankingSchema } from '../../../utils/Validations/bankingValidationSchema';
import { getDisabledClasses } from '../../../utils/global-utils';
import { EVENT_CAT } from '../../../utils/eventConfig';

import TitleHeader from '../../Shared/TitleHeader';
import FooterFormButtons from '../../Shared/FooterFormButtons';
import ErrorMessage from '../../Shared/ErrorMessage';
import HeadFormButtons from '../../Shared/HeadFormButtons';
import BankingYearSelect from './BankingYearSelect';
import SpanText from '../../Shared/SpanText.jsx';

export default function BankingMondaysForm({ mode = 'create', event = [], year }) {

  const navigate = useNavigate();
  const location = useLocation();
  const { createEditBankingEvents, loadEvents, eventData, setEventData, loading, setLoading } = useEvents();
  const [formErrors, setFormErrors] = useState({});
  const [checkedDates, setCheckedDates] = useState(new Set());
  const viewMode = mode === 'view';
  const disabledClasses = viewMode && 'cursor-not-allowed';

  useEffect(() => {
    const loadFormData = async () => {
      try {

        await loadEvents({ categoryKeys: [EVENT_CAT.B_MONDAYS.key], year: year, anyDateInCategory: true });

      } catch (error) {
        console.error("Error cargando dependencias del formulario", error);
      } 
    };

    loadFormData();
  }, [year]);

  // Inicializamos los checks basados en los eventos existentes
  useEffect(() => {
    if (!loading && Array.isArray(eventData)) {
      const newSet = new Set();
      
      eventData.forEach(e => {
        const d = e.start?.substring(0, 10);
        if (d) newSet.add(d);
      });

      setCheckedDates(newSet);
    }
  }, [eventData, loading]);

  const yearMondays = useMemo(() => generateMondays(year), [year]);

  const handleToggle = (dateStr) => {

    if (viewMode) return;

    setCheckedDates(prev => {
    const newSet = new Set(prev);
    
    if (newSet.has(dateStr)) {
      // Desmarcando
      newSet.delete(dateStr);
      
      // Limpiando title
      const inputElement = document.getElementById(`input-${dateStr}`);
      if (inputElement) {
        inputElement.value = ""; 
      }
    } else {
      newSet.add(dateStr);
    }
    
      return newSet;
    });

    // Limpiamos errores de esa fecha y el global al interactuar
    setFormErrors(prev => {
      const newErrs = { ...prev };
      delete newErrs[dateStr];
      delete newErrs.global;
      return newErrs;
    });
  };

  const handleSave = async () => {
    
    const dataToValidate = Array.from(checkedDates).map(dateStr => ({
      start: dateStr,
      title: document.getElementById(`input-${dateStr}`)?.value || ""
    }));

    try {
      setFormErrors({});
      const dynamicSchema = bankingSchema(mode);
      await dynamicSchema.validate(dataToValidate, { abortEarly: false });

      await createEditBankingEvents(dataToValidate, year, mode);
          
      navigate(`/eventos/lunes-bancarios?year=${year}`, { 
        state: { justChanged: true }
      });

    } catch (err) {
      const errorsFound = {};

      if (!err.inner || err.inner.length === 0 || !err.inner.some(e => e.path.includes('['))) {
        errorsFound['global'] = err.message;

      } else {

        err.inner.forEach(error => {
          const match = error.path.match(/\[(\d+)\]/);
          if (match) {
            const index = match[1];
            const dateKey = dataToValidate[index].start;
            errorsFound[dateKey] = error.message;
          }
        });
      }
      setFormErrors(errorsFound);
    }
  };

  // Cambio de año: viaja en la URL, recarga fechas y registros del año elegido
  const handleYearChange = (newYear) => {
    if (newYear === year) return;

    setCheckedDates(new Set());
    setFormErrors({});
    navigate(`${location.pathname}?year=${newYear}`, { replace: true });
  };

  return (
    <div className="flex flex-col h-full text-white w-full p-2">
        {(viewMode) && <HeadFormButtons url={`/eventos/lunes-bancarios/edit?year=${year}`} data={eventData} /> }

      <header className="mb-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <TitleHeader title={`Calendario Bancario ${year}`} />
            <p className="text-sm text-gray-400">
              {viewMode 
                ? "Vista de consulta de los lunes bancarios registrados." 
                : "Marca los lunes y escribe el motivo. Solo se guardarán los marcados."}
            </p>
          </div>

          <BankingYearSelect year={year} onYearChange={handleYearChange} />
        </div>
        
        {formErrors.global && (
          <div className="mt-4 p-3 bg-red-900/30 border border-red-500 rounded-lg flex items-center gap-2 animate-in fade-in duration-300">
            <span className="text-red-500 text-sm font-bold">⚠️ {formErrors.global}</span>
          </div>
        )}
      </header>

      <div className="table-container overflow-y-auto max-h-[500px] pr-2 custom-scrollbar">
        {loading ? (
          <SpanText text="Cargando..." colSpan={6} />
        ) : (
          yearMondays.map((date) => {
            const dateStr = date.toISOString().split('T')[0];
            const isChecked = checkedDates.has(dateStr);
            const errorMsg = formErrors[dateStr];
            
            // Buscamos el valor inicial en los eventos recibidos
            const initialValue = eventData?.find(e => e.start?.startsWith(dateStr))?.title || "";

            return (
              <div key={dateStr} className="flex flex-col mb-2">
                <div className={`flex items-center gap-3 p-3 rounded-lg transition-all 
                  ${isChecked ? 'check-active border-l-4 border-gray-500' : 'bg-gray-800/40 border-l-4 border-transparent'}
                  ${disabledClasses} `}
                >
                  <input 
                    type="checkbox" 
                    className={`w-5 h-5 accent-blue-500 disabled:opacity-50 ${disabledClasses}`}
                    checked={isChecked}
                    onChange={() => handleToggle(dateStr)}
                    disabled={viewMode}
                  />
                  
                  <div className="w-24 shrink-0">
                    <p className="font-bold">{date.toLocaleDateString('es-VE', { day: '2-digit', month: 'short' })}</p>
                    <p className="text-[10px] uppercase text-gray-500">Lunes</p>
                  </div>

                  <input 
                    id={`input-${dateStr}`}
                    type="text"
                    key={`${dateStr}-${initialValue}`} // Fuerza actualización si cambian los datos
                    defaultValue={initialValue}
                    disabled={!isChecked || viewMode}
                    placeholder={isChecked ? "Título del feriado..." : "Deshabilitado"}
                    className={`filter-input flex-1 bg-gray-950 border p-2 rounded text-sm outline-none transition-all disabled:opacity-40 ${disabledClasses}`}
                  />
                </div>
                
                {errorMsg && <div className="ml-14"><ErrorMessage msg={errorMsg} /></div>}
              </div>
            );
          })
        )}
      </div>

      <FooterFormButtons 
        onBack={() => navigate(`/eventos/lunes-bancarios?year=${year}`)} 
        onSave={handleSave}
        mode={mode} 
        navigate={navigate} 
        txtCreate={`Calendario ${year}`}
        permissions={["create-events", "edit-events"]} 
      />
    </div>
  );
}