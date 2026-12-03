import { useGlobalData } from '../../../context/GlobalDataContext';
import { today } from '../../../utils/Attendance/attendance-query-utils';

const BUTTON_CLASSES = 'px-3 py-2 rounded border border-white/10 hover:bg-white/10 transition-colors disabled:opacity-50';

export default function AttendanceQueryFilter({ start, end, departmentId, error, onRangeChange, onDepartmentChange, disabled }) {
  const { filteredDepartments } = useGlobalData();

  const handleDateInput = (field) => (event) => {
    if (event.target.value) onRangeChange({ start, end, [field]: event.target.value });
  };

  const setToday = () => {
    const date = today();
    onRangeChange({ start: date, end: date });
  };

  return (
    <div className="flex flex-col gap-2 mb-4">
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col text-sm gap-1">
          Fecha inicio
          <input type="date" className="filter-input rounded" value={start} onChange={handleDateInput('start')} />
        </label>

        <label className="flex flex-col text-sm gap-1">
          Fecha fin
          <input type="date" className="filter-input rounded" value={end} onChange={handleDateInput('end')} />
        </label>

        <button type="button" className={BUTTON_CLASSES} onClick={setToday} disabled={disabled}>
          Hoy
        </button>

        <label className="flex flex-col text-sm gap-1">
          Departamento
          <select
            className="filter-input rounded bg-[#535557]"
            value={departmentId}
            onChange={(event) => onDepartmentChange(event.target.value)}
          >
            <option value="">Todos</option>
            {(filteredDepartments ?? []).map((department) => (
              <option key={department.id} value={department.id}>{department.departmentName}</option>
            ))}
          </select>
        </label>
      </div>

      {error && <p className="text-sm text-red-300" role="alert">{error}</p>}
    </div>
  );
}
