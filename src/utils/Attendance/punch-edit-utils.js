import dayjs from 'dayjs';
import { formatTimeRelativeTo, sourceLabel, verifyMethodLabel } from './attendance-query-utils.js';

const DATE_FORMAT = 'YYYY-MM-DD';
const INPUT_DATE_TIME_FORMAT = 'YYYY-MM-DDTHH:mm';
const API_DATE_TIME_FORMAT = 'YYYY-MM-DD HH:mm:ss';
// <input type="datetime-local"> value, seconds optional
const INPUT_DATE_TIME_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/;

export const REASON_MIN_LENGTH = 5;
export const REASON_MAX_LENGTH = 255;

const HISTORY_ACTION_LABELS = {
  created: 'Agregado',
  corrected: 'Corregido',
  voided: 'Anulado',
};

// Moves a "YYYY-MM-DD" date by `days` (negative goes back)
export function shiftDate(date, days) {
  return dayjs(date).add(days, 'day').format(DATE_FORMAT);
}

// Default value for a new punch: the selected date at 08:00
export function defaultPunchDateTime(date) {
  return `${date}T08:00`;
}

// "Y-m-d H:i:s" → datetime-local input value
export function toInputDateTime(dateTime) {
  if (!dateTime) return '';
  const value = dayjs(dateTime);
  return value.isValid() ? value.format(INPUT_DATE_TIME_FORMAT) : '';
}

// datetime-local input value → "Y-m-d H:i:s" expected by the API
export function toApiDateTime(inputValue) {
  return dayjs(inputValue).format(API_DATE_TIME_FORMAT);
}

/**
 * Validates the punch modal before sending it. Returns { dateTime?, reason? } with the messages,
 * an empty object when valid. `withDateTime` is false for the void modal, which only asks for a reason.
 */
export function validatePunchForm({ dateTime, reason, withDateTime = true }, now = dayjs()) {
  const errors = {};

  if (withDateTime) {
    if (!dateTime || !INPUT_DATE_TIME_PATTERN.test(dateTime) || !dayjs(dateTime).isValid()) {
      errors.dateTime = 'Ingrese una fecha y hora válida.';
    } else if (dayjs(dateTime).isAfter(now)) {
      errors.dateTime = 'La fecha y hora no puede ser futura.';
    }
  }

  const trimmed = (reason ?? '').trim();
  if (trimmed.length < REASON_MIN_LENGTH) {
    errors.reason = `El motivo debe tener al menos ${REASON_MIN_LENGTH} caracteres.`;
  } else if (trimmed.length > REASON_MAX_LENGTH) {
    errors.reason = `El motivo no puede superar ${REASON_MAX_LENGTH} caracteres.`;
  }

  return errors;
}

export function sortPunches(punches = []) {
  return [...punches].sort((a, b) => dayjs(a.punched_at).valueOf() - dayjs(b.punched_at).valueOf());
}

// "Biométrico · Rostro" / "Manual"
export function punchOriginLabel(punch) {
  return [sourceLabel(punch.source), verifyMethodLabel(punch.verify_method)].filter(Boolean).join(' · ');
}

export function voidTooltip(punch) {
  if (!punch.voided) return undefined;
  const by = punch.voided_by_name ? `Anulado por ${punch.voided_by_name}` : 'Anulado';
  return punch.void_reason ? `${by}: ${punch.void_reason}` : by;
}

// Time of the punch this one replaces, or '' when it replaces nothing (or the original is not in the list)
export function replacedPunchTime(punch, punches, date) {
  if (!punch.replaces_punch_id) return '';
  const original = punches.find((candidate) => candidate.id === punch.replaces_punch_id);
  return original ? formatTimeRelativeTo(original.punched_at, date) : '';
}

export function historyActionLabel(action) {
  return HISTORY_ACTION_LABELS[action] ?? action ?? '';
}

// "08:05 → 08:00" for a correction, the affected time for created/voided entries
export function formatHistoryDetail(entry, date) {
  const before = entry.before?.punched_at ? formatTimeRelativeTo(entry.before.punched_at, date) : '';
  const after = entry.after?.punched_at ? formatTimeRelativeTo(entry.after.punched_at, date) : '';

  if (entry.action === 'corrected') return [before, after].filter(Boolean).join(' → ');
  if (entry.action === 'voided') return before || after;
  return after || before;
}

export function formatHistoryDateTime(dateTime) {
  return dateTime ? dayjs(dateTime).format('DD/MM/YYYY HH:mm') : '';
}

// "Ana Pérez (V-123)" / "Ana Pérez (V-123) — retirado"
export function employeeOptionLabel(employee) {
  const label = `${employee.full_name} (${employee.ci})`;
  return employee.retired ? `${label} — retirado` : label;
}

// Employees of the chosen department (all when none is chosen); the API already returns them ordered
export function employeesOfDepartment(employees = [], departmentId) {
  if (!departmentId) return employees;
  return employees.filter((employee) => String(employee.department_id) === String(departmentId));
}

// 422 → main message plus the field messages; anything else → the message as is
export function apiErrorMessage(error) {
  const data = error.response?.data;
  const message = data?.message ?? error.message;
  const fieldMessages = Object.values(data?.errors ?? {}).flat().filter((text) => text && text !== message);
  return [message, ...fieldMessages].filter(Boolean).join(' ');
}
