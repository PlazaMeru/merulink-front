import { useNavigate } from 'react-router-dom';

import { normalizeDateToString, getBankingYearOptions } from "../../../utils/date-utils";

import TitleHeader from "../../Shared/TitleHeader";
import LabelFieldForm from "../../Shared/LabelFieldForm";
import RowTableLoading from '../../Shared/RowTableLoading.jsx';

function BankingMondaysList({ events = [], loading, year, onYearChange }) {

  const navigate = useNavigate();
  const yearOptions = getBankingYearOptions();
  const selectedYear = year ?? new Date().getFullYear();

  const selectedEvent = () => {
    navigate(`/eventos/lunes-bancarios/ver?year=${selectedYear}`); 
  };

  return (
    <div className="main-data-cont table-container">

      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">

        <div>
          <TitleHeader title={`Calendario de Lunes Bancarios ${selectedYear}`} />
          <p className="text-sm text-gray-400">Este listado contiene las fechas registradas de los lunes bancarios del año seleccionado.</p>
        </div>

        {/* Selector de año: el actual y el siguiente */}
        <div className="flex items-center gap-2">
          <LabelFieldForm field="Año" dynamicClasses="text-sm! mt-0!" />
          <select
            aria-label="Año del calendario de lunes bancarios"
            className="input-dark w-28 text-center"
            value={selectedYear}
            onChange={(e) => onYearChange?.(Number(e.target.value))}
          >
            {yearOptions.map((option) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="rounded-lg shadow">
          <RowTableLoading colSpan={3} />
        </div>
      ) : events.length === 0 ? (
        <div className="p-4">No existe calendario Bancario para el año {selectedYear}.</div>
      ) : (
        
        <div className="rounded-lg shadow">
          <table className="min-w-full border-collapse text-sm sm:text-base">
              <thead>
              <tr className="tr-thead-table">
                <th className="px-4 py-3 text-left font-semibold">Título</th>
                <th className="px-4 py-3 text-left font-semibold">Fecha</th>
                <th className="px-4 py-3 text-left font-semibold">Tipo Evento</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <RowTableLoading colSpan={6} />
              ) : (
                events.map((item) => {
                  const eventIsToday = item?.start.split('T')[0] === new Date().toISOString().split('T')[0];
                  return (
                    <tr
                      key={item.id}
                      title={eventIsToday ? "¡Este evento es Hoy!" : ''}
                      onClick={() => selectedEvent()}
                      className={`border-b tr-table hover:bg-blue-50 transition-colors duration-150 ${eventIsToday && '!border !border-red-500 hover:!border-3 '}`}
                    >
                      <td className="px-4 py-3 text-white-800 font-medium">{item.title}</td>
                      <td className="px-4 py-3 text-white-800 font-medium ">{normalizeDateToString(item.start)}</td>
                      <td className="px-4 py-3 text-white-700">{item.extendedProps.category.label}</td>
                    </tr>
                  );
                })
             )}
            </tbody>
          </table>
        </div>
        
      )}
    </div> 
  );
}

export default BankingMondaysList;