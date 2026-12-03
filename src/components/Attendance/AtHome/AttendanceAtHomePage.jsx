import { useEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import { useAttendanceAtHome } from '../../../context/AttendanceAtHomeContext';
import { formatSnapshotDate, formatSnapshotTime } from '../../../utils/Attendance/at-home-utils';

import ProtectedElement from '../../Shared/ProtectedElement';
import TitleHeader from '../../Shared/TitleHeader';
import LoadingSpinner from '../../Shared/LoadingSpinner';
import AttendanceAtHomeFilter from './AttendanceAtHomeFilter';
import AttendanceAtHomeGrid from './AttendanceAtHomeGrid';
import BiometricSyncStatus from '../BiometricSyncStatus';

const SUMMARY_CHIPS = [
  { key: 'inside', label: 'En instalaciones', className: 'bg-green-500/30 border-green-400/40' },
  { key: 'missing', label: 'Sin marcar', className: 'bg-red-500/30 border-red-400/40' },
  { key: 'out', label: 'Salió', className: 'bg-amber-500/30 border-amber-400/40' },
];

function AttendanceAtHome() {
  const { data, loading, loadSnapshot } = useAttendanceAtHome();
  const [departmentId, setDepartmentId] = useState('');
  const gridRef = useRef(null);

  // A snapshot: queried on entry and on demand, never auto-refreshed
  useEffect(() => {
    loadSnapshot({ departmentId });
  }, [departmentId, loadSnapshot]);

  const canExport = Boolean(data?.departments?.length) && !loading;

  return (
    <div className="main-data-cont table-container">
      <div className="titles-table">
        <TitleHeader title="Personal en instalaciones" />
        <div className="flex flex-wrap items-center gap-4">
          <BiometricSyncStatus onSynced={() => loadSnapshot({ departmentId })} />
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

      <div className="flex flex-wrap items-end justify-between gap-4 mb-4">
        {data?.generated_at && (
          <p className="text-lg">
            Consulta realizada a las{' '}
            <span className="text-2xl font-bold tabular-nums text-[#00A4BC]">{formatSnapshotTime(data.generated_at)}</span>
            {' '}del {formatSnapshotDate(data.generated_at)}
          </p>
        )}

        <AttendanceAtHomeFilter
          departmentId={departmentId}
          onDepartmentChange={setDepartmentId}
          onRefresh={() => loadSnapshot({ departmentId })}
          disabled={loading}
        />
      </div>

      {data?.totals && (
        <ul className="flex flex-wrap gap-2 mb-4 text-sm">
          {SUMMARY_CHIPS.map((chip) => (
            <li key={chip.key} className={`px-3 py-1 rounded-full border ${chip.className}`}>
              {chip.label} <strong className="tabular-nums">{data.totals[chip.key] ?? 0}</strong>
            </li>
          ))}
        </ul>
      )}

      <div className="w-full flex flex-col gap-3 p-2 bg-[#535557] rounded-lg">
        {loading ? <LoadingSpinner /> : <AttendanceAtHomeGrid ref={gridRef} data={data} />}
      </div>
    </div>
  );
}

export default function AttendanceAtHomePage() {
  return (
    <main className="flex-1 rounded p-4 min-h-[60vh]">
      <ProtectedElement permission="view-at-home-attendances" element={<AttendanceAtHome />} />
    </main>
  );
}
