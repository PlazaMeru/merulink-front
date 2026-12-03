import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useGlobalData } from '../../../context/GlobalDataContext';
import { buildWeekLabel, shiftWeek } from '../../../utils/Attendance/prepayroll-utils';

const NAV_BUTTON_CLASSES = 'flex items-center gap-1 px-3 py-2 rounded border border-white/10 hover:bg-white/10 transition-colors disabled:opacity-50';

export default function PrepayrollFilter({ date, departmentId, onDateChange, onDepartmentChange, disabled }) {
  const { filteredDepartments } = useGlobalData();

  const handleDateInput = (event) => {
    if (event.target.value) onDateChange(event.target.value);
  };

  return (
    <div className="flex flex-col gap-3 mb-4">
      <div className="flex flex-wrap items-end gap-3">
        <button type="button" className={NAV_BUTTON_CLASSES} onClick={() => onDateChange(shiftWeek(date, -1))} disabled={disabled}>
          <ChevronLeft className="w-4 h-4" /> Semana anterior
        </button>

        <label className="flex flex-col text-sm gap-1">
          Fecha
          <input type="date" className="filter-input rounded" value={date} onChange={handleDateInput} />
        </label>

        <button type="button" className={NAV_BUTTON_CLASSES} onClick={() => onDateChange(shiftWeek(date, 1))} disabled={disabled}>
          Semana siguiente <ChevronRight className="w-4 h-4" />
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

      <p className="text-base font-semibold text-gray-100">{buildWeekLabel(date)}</p>
    </div>
  );
}
