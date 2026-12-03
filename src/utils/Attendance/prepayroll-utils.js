import dayjs from 'dayjs';

// La semana de prenómina va de viernes a jueves
const WEEK_START_DAY = 5;
const DATE_FORMAT = 'YYYY-MM-DD';
export const WEEKDAY_SHORT = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];

export const DAY_STATUS_LABELS = {
  worked: 'Trabajado',
  worked_unscheduled: 'Trabajado sin turno programado',
  incomplete: 'Marcaje incompleto',
  absent: 'Falta',
  holiday: 'Feriado',
  rest: 'Libre',
  vacation: 'Vacaciones',
  permission: 'Permiso',
  retired: 'Baja',
};

// Leyenda de las etiquetas que se muestran en cada celda de día
export const DAY_LABEL_LEGEND = [
  { label: '<turno>', description: 'Trabajado (código del turno)' },
  { label: '✓', description: 'Trabajado sin código de turno' },
  { label: 'EXTRA', description: 'Trabajado sin turno programado' },
  { label: '!', description: 'Marcaje incompleto' },
  { label: 'F', description: 'Falta' },
  { label: 'FER', description: 'Feriado' },
  { label: 'L', description: 'Libre' },
  { label: 'VAC', description: 'Vacaciones' },
  { label: 'PER', description: 'Permiso' },
  { label: 'BAJA', description: 'Baja' },
];

export function getWeekStart(date) {
  const current = dayjs(date);
  const offset = (current.day() - WEEK_START_DAY + 7) % 7;
  return current.subtract(offset, 'day').format(DATE_FORMAT);
}

export function getWeekEnd(date) {
  return dayjs(getWeekStart(date)).add(6, 'day').format(DATE_FORMAT);
}

export function shiftWeek(date, direction) {
  return dayjs(getWeekStart(date)).add(direction * 7, 'day').format(DATE_FORMAT);
}

export function formatMinutes(minutes) {
  const total = Math.max(0, Math.round(Number(minutes) || 0));
  const hours = Math.floor(total / 60);
  const rest = String(total % 60).padStart(2, '0');
  return `${String(hours).padStart(2, '0')}:${rest}`;
}

// "vie 20/11"
export function formatShortDay(date) {
  const value = dayjs(date);
  return `${WEEKDAY_SHORT[value.day()]} ${value.format('DD/MM')}`;
}

export function buildWeekLabel(date) {
  const start = getWeekStart(date);
  return `Semana del ${formatShortDay(start)} al ${formatShortDay(getWeekEnd(date))}`;
}

// Fechas (YYYY-MM-DD) de los 7 días de la semana que contiene `date`
export function getWeekDates(date) {
  const start = dayjs(getWeekStart(date));
  return Array.from({ length: 7 }, (_, index) => start.add(index, 'day').format(DATE_FORMAT));
}

export function dayCellLabel(day) {
  if (!day) return '';

  switch (day.status) {
    case 'worked':
      return day.shift_code ?? '✓';
    case 'worked_unscheduled':
      return 'EXTRA';
    case 'incomplete':
      return `${day.shift_code ?? ''} !`.trim();
    case 'absent':
      return 'F';
    case 'holiday':
      return 'FER';
    case 'rest':
      return 'L';
    case 'vacation':
      return 'VAC';
    case 'permission':
      return 'PER';
    case 'retired':
      return 'BAJA';
    default:
      return '';
  }
}

export function dayTooltip(day) {
  if (!day) return '';
  const status = DAY_STATUS_LABELS[day.status] ?? day.status;
  const lines = [status, `Horas: ${formatMinutes(day.worked_minutes)}`];
  if (day.is_holiday) lines.push('Feriado');
  if (day.is_sunday) lines.push('Domingo');
  if (day.needs_review) lines.push('Requiere revisión');
  return lines.join(' · ');
}

const WORKED_STATUSES = ['worked', 'worked_unscheduled', 'incomplete'];

export function isWorkedDay(day) {
  return Boolean(day && WORKED_STATUSES.includes(day.status));
}

// Aplana departamentos → fila cabecera por departamento + filas de empleados
export function buildGridRows(departments = []) {
  const rows = [];

  departments.forEach((department) => {
    if (!department.employees?.length) return;

    rows.push({
      isDepartmentHeader: true,
      rowId: `department-${department.id}`,
      departmentName: department.name,
    });

    department.employees.forEach((employee) => {
      const daysByDate = {};
      (employee.days ?? []).forEach((day) => {
        daysByDate[day.date] = day;
      });

      rows.push({
        ...employee,
        rowId: `employee-${department.id}-${employee.employee_id}`,
        departmentName: department.name,
        daysByDate,
      });
    });
  });

  return rows;
}

export function buildCsvFileName(weekStart, weekEnd) {
  return `prenomina_${weekStart}_${weekEnd}.csv`;
}

const WEEKDAY_LONG = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
export const DECREED_TITLE_MAX_LENGTH = 150;

// "2026-12-07" → "07/12/2026 (lunes)"
export function formatDecreedDate(date) {
  const value = dayjs(date);
  if (!value.isValid()) return date ?? '';
  return `${value.format('DD/MM/YYYY')} (${WEEKDAY_LONG[value.day()]})`;
}

// Newest first; "YYYY-MM-DD" strings sort correctly as text
export function sortDecreedHolidays(holidays = []) {
  return [...holidays].sort((a, b) => String(b.date).localeCompare(String(a.date)));
}

// Client-side check mirroring StoreDecreedHolidayRequest; returns { date?, title? }
export function validateDecreedHolidayForm({ date, title }) {
  const errors = {};
  if (!date || !dayjs(date, DATE_FORMAT).isValid()) errors.date = 'La fecha es obligatoria.';

  const trimmed = (title ?? '').trim();
  if (!trimmed) {
    errors.title = 'El motivo es obligatorio.';
  } else if (trimmed.length > DECREED_TITLE_MAX_LENGTH) {
    errors.title = `El motivo no puede superar los ${DECREED_TITLE_MAX_LENGTH} caracteres.`;
  }
  return errors;
}

// Laravel 422 body → { field: first message }; empty object for any other error
export function fieldErrorsFrom(error) {
  if (error?.response?.status !== 422) return {};
  const entries = Object.entries(error.response.data?.errors ?? {});
  return Object.fromEntries(entries.map(([field, messages]) => [field, [].concat(messages)[0]]));
}
