import dayjs from 'dayjs';
import { WEEKDAY_SHORT, formatMinutes } from './prepayroll-utils.js';

const DATE_FORMAT = 'YYYY-MM-DD';
export const MAX_RANGE_DAYS = 31;

export const QUERY_STATUS_LABELS = {
  worked: 'Trabajado',
  absent: 'Falta',
  incomplete: 'Incompleto',
  worked_unscheduled: 'Sin horario',
  rest: 'Descanso',
  vacation: 'Vacaciones',
  permission: 'Permiso',
  retired: 'Retirado',
  holiday: 'Feriado',
};

const VERIFY_METHOD_LABELS = {
  face: 'Rostro',
  fingerprint: 'Huella',
  card: 'Tarjeta',
  password: 'Clave',
};

const SOURCE_LABELS = { biometric: 'Biométrico', manual: 'Manual' };

export function today() {
  return dayjs().format(DATE_FORMAT);
}

// Returns an error message for an invalid range, or null. The range is inclusive: 31 days at most.
export function validateRange(start, end) {
  if (!start || !end) return 'Seleccione la fecha de inicio y la fecha de fin.';
  const startDate = dayjs(start);
  const endDate = dayjs(end);
  if (endDate.isBefore(startDate, 'day')) return 'La fecha fin debe ser igual o posterior a la fecha inicio.';
  if (endDate.diff(startDate, 'day') + 1 > MAX_RANGE_DAYS) return `El rango no puede superar ${MAX_RANGE_DAYS} días.`;
  return null;
}

// "vie 20/11/2026"
export function formatDayWithWeekday(date) {
  const value = dayjs(date);
  return `${WEEKDAY_SHORT[value.day()]} ${value.format('DD/MM/YYYY')}`;
}

// "Y-m-d H:i:s" → "HH:mm", with "(+N)" when it falls on another day than `date`
export function formatTimeRelativeTo(dateTime, date) {
  if (!dateTime) return '';
  const value = dayjs(dateTime);
  const time = value.format('HH:mm');
  const offset = value.startOf('day').diff(dayjs(date).startOf('day'), 'day');
  if (offset === 0) return time;
  return `${time} (${offset > 0 ? '+' : ''}${offset})`;
}

export function formatSchedule(day) {
  if (!day.scheduled_start || !day.scheduled_end) return day.shift_code ?? '—';
  const range = `${dayjs(day.scheduled_start).format('HH:mm')}–${dayjs(day.scheduled_end).format('HH:mm')}`;
  return day.shift_code ? `${day.shift_code} ${range}` : range;
}

export function verifyMethodLabel(method) {
  if (!method) return '';
  return VERIFY_METHOD_LABELS[method] ?? method;
}

export function sourceLabel(source) {
  if (!source) return '';
  return SOURCE_LABELS[source] ?? source;
}

export function formatPunches(day) {
  return (day.punches ?? []).map((punch) => formatTimeRelativeTo(punch.punched_at, day.date)).join(' · ');
}

export function punchesTooltip(day) {
  return (day.punches ?? [])
    .map((punch) => {
      const details = [verifyMethodLabel(punch.verify_method), SOURCE_LABELS[punch.source] ?? punch.source]
        .filter(Boolean)
        .join(', ');
      const time = formatTimeRelativeTo(punch.punched_at, day.date);
      return details ? `${time} ${details}` : time;
    })
    .join(' · ');
}

// "Biométrico · Rostro, Huella" / "Manual" / "Mixto · Rostro"
export function formatMethod(day) {
  const punches = day.punches ?? [];
  if (!punches.length) return '';

  const sources = new Set(punches.map((punch) => punch.source));
  const sourceLabel = sources.size > 1 ? 'Mixto' : (SOURCE_LABELS[[...sources][0]] ?? [...sources][0]);

  const methods = [...new Set(punches.map((punch) => verifyMethodLabel(punch.verify_method)).filter(Boolean))];
  return methods.length ? `${sourceLabel} · ${methods.join(', ')}` : sourceLabel;
}

export function formatSpan(day) {
  return day.span_minutes == null ? '' : formatMinutes(day.span_minutes);
}

export function spanTooltip(day) {
  return `Horas netas trabajadas: ${formatMinutes(day.worked_minutes)}`;
}

export function statusLabel(status) {
  return QUERY_STATUS_LABELS[status] ?? status ?? '';
}

// Flattens departments → one header row per department + one row per employee-day
export function buildQueryRows(departments = []) {
  const rows = [];

  departments.forEach((department) => {
    if (!department.employees?.length) return;

    rows.push({
      isDepartmentHeader: true,
      rowId: `department-${department.id}`,
      departmentName: department.name,
    });

    department.employees.forEach((employee) => {
      (employee.days ?? []).forEach((day) => {
        rows.push({
          ...day,
          rowId: `day-${department.id}-${employee.employee_id}-${day.date}`,
          employee_id: employee.employee_id,
          num_employee: employee.num_employee,
          ci: employee.ci,
          full_name: employee.full_name,
          departmentName: department.name,
        });
      });
    });
  });

  return rows;
}

export function buildQueryCsvFileName(start, end) {
  return `consulta-asistencia-${start}_${end}.csv`;
}
