import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useGlobalData } from '../../../context/GlobalDataContext';
import { today } from '../../../utils/Attendance/attendance-query-utils.js';
import { employeeOptionLabel, employeesOfDepartment, shiftDate } from '../../../utils/Attendance/punch-edit-utils.js';

const BUTTON_CLASSES = 'px-3 py-2 rounded border border-white/10 hover:bg-white/10 transition-colors disabled:opacity-50';

export default function AttendanceEditFilter({
  employees,
  loadingEmployees,
  departmentId,
  employeeId,
  date,
  onDepartmentChange,
  onEmployeeChange,
  onDateChange,
}) {
  const { filteredDepartments } = useGlobalData();
  const options = employeesOfDepartment(employees, departmentId);

  const handleDepartmentChange = (event) => {
    const nextDepartmentId = event.target.value;
    onDepartmentChange(nextDepartmentId);
    // Drop the employee when it does not belong to the new department
    const stillListed = employeesOfDepartment(employees, nextDepartmentId)
      .some((employee) => String(employee.id) === String(employeeId));
    if (!stillListed) onEmployeeChange('');
  };

  return (
    <div className="flex flex-wrap items-end gap-3 mb-4">
      <label className="flex flex-col text-sm gap-1">
        Departamento
        <select className="filter-input rounded bg-[#535557]" value={departmentId} onChange={handleDepartmentChange}>
          <option value="">Todos</option>
          {(filteredDepartments ?? []).map((department) => (
            <option key={department.id} value={department.id}>{department.departmentName}</option>
          ))}
        </select>
      </label>

      <label className="flex flex-col text-sm gap-1">
        Empleado
        <select
          className="filter-input rounded bg-[#535557] min-w-64"
          value={employeeId}
          onChange={(event) => onEmployeeChange(event.target.value)}
          disabled={loadingEmployees}
        >
          <option value="">{loadingEmployees ? 'Cargando...' : 'Seleccione un empleado'}</option>
          {options.map((employee) => (
            <option key={employee.id} value={employee.id}>
              {employeeOptionLabel(employee)}
            </option>
          ))}
        </select>
      </label>

      <div className="flex items-end gap-1">
        <button type="button" className={BUTTON_CLASSES} onClick={() => onDateChange(shiftDate(date, -1))} title="Día anterior">
          <ChevronLeft className="w-4 h-4" />
        </button>
        <label className="flex flex-col text-sm gap-1">
          Fecha
          <input
            type="date"
            className="filter-input rounded"
            value={date}
            max={today()}
            onChange={(event) => event.target.value && onDateChange(event.target.value)}
          />
        </label>
        <button
          type="button"
          className={BUTTON_CLASSES}
          onClick={() => onDateChange(shiftDate(date, 1))}
          disabled={date >= today()}
          title="Día siguiente"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <button type="button" className={BUTTON_CLASSES} onClick={() => onDateChange(today())} disabled={date === today()}>
        Hoy
      </button>
    </div>
  );
}
