import { useEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import { useAttendanceQuery } from '../../../context/AttendanceQueryContext';
import { today, validateRange } from '../../../utils/Attendance/attendance-query-utils';

import ProtectedElement from '../../Shared/ProtectedElement';
import TitleHeader from '../../Shared/TitleHeader';
import LoadingSpinner from '../../Shared/LoadingSpinner';
import AttendanceQueryFilter from './AttendanceQueryFilter';
import AttendanceQueryGrid from './AttendanceQueryGrid';
import BiometricSyncStatus from '../BiometricSyncStatus';

function AttendanceQuery() {
  const { data, loading, loadPunches } = useAttendanceQuery();
  const [range, setRange] = useState(() => ({ start: today(), end: today() }));
  const [departmentId, setDepartmentId] = useState('');
  const gridRef = useRef(null);

  const rangeError = validateRange(range.start, range.end);

  useEffect(() => {
    if (rangeError) return;
    loadPunches({ start: range.start, end: range.end, departmentId });
  }, [range.start, range.end, departmentId, rangeError, loadPunches]);

  // New punches may have arrived after a sync; an invalid range has nothing to reload
  const reloadPunches = () => {
    if (!rangeError) loadPunches({ start: range.start, end: range.end, departmentId });
  };

  const canExport = !rangeError && Boolean(data?.departments?.length) && !loading;

  return (
    <div className="main-data-cont table-container">
      <div className="titles-table">
        <TitleHeader title="Consultar asistencia" />
        <div className="flex flex-wrap items-center gap-4">
          <BiometricSyncStatus onSynced={reloadPunches} />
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

      <AttendanceQueryFilter
        start={range.start}
        end={range.end}
        departmentId={departmentId}
        error={rangeError}
        onRangeChange={setRange}
        onDepartmentChange={setDepartmentId}
        disabled={loading}
      />

      {!rangeError && (
        <div className="w-full flex flex-col gap-3 p-2 bg-[#535557] rounded-lg">
          {loading ? <LoadingSpinner /> : <AttendanceQueryGrid ref={gridRef} data={data} />}

          <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-300">
            <li><span className="inline-block w-3 h-3 align-middle rounded-sm bg-amber-500/60" /> Por revisar</li>
            <li><span className="inline-block w-3 h-3 align-middle rounded-sm bg-red-500/60" /> Falta</li>
          </ul>
        </div>
      )}
    </div>
  );
}

export default function AttendanceQueryPage() {
  return (
    <main className="flex-1 rounded p-4 min-h-[60vh]">
      <ProtectedElement permission="view-attendances" element={<AttendanceQuery />} />
    </main>
  );
}
