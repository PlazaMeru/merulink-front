import { RefreshCw } from 'lucide-react';
import { useGlobalData } from '../../../context/GlobalDataContext';

const BUTTON_CLASSES = 'flex items-center gap-2 px-3 py-2 rounded border border-white/10 hover:bg-white/10 transition-colors disabled:opacity-50';

export default function AttendanceAtHomeFilter({ departmentId, onDepartmentChange, onRefresh, disabled }) {
  const { filteredDepartments } = useGlobalData();

  return (
    <div className="flex flex-wrap items-end gap-3">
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

      <button type="button" className={BUTTON_CLASSES} onClick={onRefresh} disabled={disabled}>
        <RefreshCw className="w-4 h-4" /> Actualizar
      </button>
    </div>
  );
}
