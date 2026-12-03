import { useEffect, useRef, useState } from 'react';
import dayjs from 'dayjs';
import { CalendarX, Download } from 'lucide-react';
import { usePrepayroll } from '../../../context/PrepayrollContext';
import { DAY_LABEL_LEGEND, getWeekStart } from '../../../utils/Attendance/prepayroll-utils';

import ProtectedElement from '../../Shared/ProtectedElement';
import HasPermission from '../../Shared/HasPermission';
import TitleHeader from '../../Shared/TitleHeader';
import LoadingSpinner from '../../Shared/LoadingSpinner';
import PrepayrollFilter from './PrepayrollFilter';
import PrepayrollGrid from './PrepayrollGrid';
import DecreedHolidaysModal from './DecreedHolidaysModal';
import BiometricSyncStatus from '../BiometricSyncStatus';

function PrepayrollReport() {
  const { data, loading, loadPrepayroll } = usePrepayroll();
  const [date, setDate] = useState(() => dayjs().format('YYYY-MM-DD'));
  const [departmentId, setDepartmentId] = useState('');
  const [showDecreedHolidays, setShowDecreedHolidays] = useState(false);
  const gridRef = useRef(null);

  // Se consulta por inicio de semana: cambiar de día dentro de la misma semana no recarga
  const weekStart = getWeekStart(date);

  useEffect(() => {
    loadPrepayroll({ date: weekStart, departmentId });
  }, [weekStart, departmentId, loadPrepayroll]);

  const canExport = Boolean(data?.departments?.length) && !loading;

  // Decreed days count as holidays, so the current week is reloaded after each change
  const reloadWeek = () => loadPrepayroll({ date: weekStart, departmentId });

  return (
    <div className="main-data-cont table-container">
      <div className="titles-table">
        <TitleHeader title="Prenómina semanal" />
        <div className="flex flex-wrap items-center gap-2">
          <BiometricSyncStatus onSynced={reloadWeek} />
          <HasPermission permissions={['edit-attendances']}>
            <button
              type="button"
              className="flex items-center gap-2 px-3 py-2 rounded border border-white/10 hover:bg-white/10 transition-colors"
              onClick={() => setShowDecreedHolidays(true)}
            >
              <CalendarX className="w-4 h-4" /> Días decretados
            </button>
          </HasPermission>
          <button
            type="button"
            className="flex items-center gap-2 px-3 py-2 rounded border border-white/10 hover:bg-white/10 transition-colors disabled:opacity-50"
            onClick={() => gridRef.current?.exportCsv()}
            disabled={!canExport}
          >
            <Download className="w-4 h-4" /> Exportar CSV
          </button>
        </div>
      </div>

      <PrepayrollFilter
        date={date}
        departmentId={departmentId}
        onDateChange={setDate}
        onDepartmentChange={setDepartmentId}
        disabled={loading}
      />

      <div className="w-full flex flex-col gap-3 p-2 bg-[#535557] rounded-lg">
        {loading ? (
          <LoadingSpinner />
        ) : (
          <PrepayrollGrid ref={gridRef} data={data} date={date} />
        )}

        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-300">
          {DAY_LABEL_LEGEND.map((item) => (
            <li key={item.label}>
              <span className="font-bold text-gray-100">{item.label}</span> {item.description}
            </li>
          ))}
          <li><span className="inline-block w-3 h-3 align-middle rounded-sm bg-amber-500/60" /> Por revisar</li>
          <li><span className="inline-block w-3 h-3 align-middle rounded-sm bg-red-500/60" /> Falta</li>
          <li><span className="inline-block w-3 h-3 align-middle rounded-sm bg-[#00A4BC]/40" /> Feriado o domingo trabajado</li>
        </ul>
      </div>

      {showDecreedHolidays && (
        <DecreedHolidaysModal onClose={() => setShowDecreedHolidays(false)} onChanged={reloadWeek} />
      )}
    </div>
  );
}

export default function PrepayrollPage() {
  return (
    <main className="flex-1 rounded p-4 min-h-[60vh]">
      <ProtectedElement permission="prepayroll-attendances" element={<PrepayrollReport />} />
    </main>
  );
}
