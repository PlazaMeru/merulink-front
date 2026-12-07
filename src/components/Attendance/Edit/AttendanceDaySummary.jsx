import { formatMinutes } from '../../../utils/Attendance/prepayroll-utils.js';
import {
  formatDayWithWeekday,
  formatSchedule,
  formatTimeRelativeTo,
  statusLabel,
} from '../../../utils/Attendance/attendance-query-utils.js';

// Same colors as Consultar / Prenómina
function statusClasses(day) {
  if (day.needs_review) return 'bg-amber-500/35';
  if (day.status === 'absent') return 'bg-red-500/35';
  return 'bg-white/10';
}

function Field({ label, children }) {
  return (
    <div className="flex flex-col">
      <span className="text-xs text-gray-400">{label}</span>
      <span className="text-sm text-white">{children || '—'}</span>
    </div>
  );
}

export default function AttendanceDaySummary({ employee, date, day }) {
  const hasSchedule = Boolean(day?.shift_code || (day?.scheduled_start && day?.scheduled_end));

  return (
    <div className="flex flex-col gap-3 p-3 rounded-lg bg-[#535557]">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <p className="text-lg font-semibold text-white">{employee.full_name}</p>
          <p className="text-sm text-gray-300">
            C.I. {employee.ci} · {employee.department_name}
          </p>
        </div>
        <span className="text-sm text-gray-300">{formatDayWithWeekday(date)}</span>
      </div>

      {day && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <Field label="Horario">{hasSchedule ? formatSchedule(day) : 'Sin horario'}</Field>
          <Field label="Estado">
            <span className={`inline-block px-2 py-0.5 rounded ${statusClasses(day)}`}>
              {statusLabel(day.status)}
              {day.needs_review ? ' · Por revisar' : ''}
            </span>
          </Field>
          <Field label="Entrada">{formatTimeRelativeTo(day.check_in, date)}</Field>
          <Field label="Salida">{formatTimeRelativeTo(day.check_out, date)}</Field>
          <Field label="Horas netas">{day.worked_minutes == null ? '' : formatMinutes(day.worked_minutes)}</Field>
        </div>
      )}
    </div>
  );
}
