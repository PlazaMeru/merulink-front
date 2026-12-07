import dayjs from 'dayjs';
import { buildGridRows } from './prepayroll-utils.js';
import { formatPunches, formatSchedule, formatTimeRelativeTo, punchesTooltip } from './attendance-query-utils.js';

export const AT_HOME_STATE_LABELS = {
  inside: 'En instalaciones',
  missing: 'Sin marcar',
  out: 'Salió',
};

export function atHomeStateLabel(state) {
  return AT_HOME_STATE_LABELS[state] ?? state ?? '';
}

// "Y-m-d H:i:s" → "HH:mm:ss"
export function formatSnapshotTime(generatedAt) {
  return generatedAt ? dayjs(generatedAt).format('HH:mm:ss') : '';
}

// "Y-m-d H:i:s" → "dd/mm/yyyy"
export function formatSnapshotDate(generatedAt) {
  return generatedAt ? dayjs(generatedAt).format('DD/MM/YYYY') : '';
}

// Calendar day of the snapshot ("YYYY-MM-DD"); punch times are shown relative to it
export function snapshotDay(generatedAt) {
  return generatedAt ? dayjs(generatedAt).format('YYYY-MM-DD') : '';
}

export function formatAtHomeSchedule(employee) {
  if (!employee.shift_code && (!employee.scheduled_start || !employee.scheduled_end)) return 'Sin horario';
  return formatSchedule(employee);
}

// Punch helpers from Consultar format against `day.date`; here the reference is the snapshot day
const relativeToSnapshot = (employee, generatedAt) => ({ ...employee, date: snapshotDay(generatedAt) });

// First punch as "HH:mm", with "(-1)" when it happened before the snapshot day
export function formatEntry(employee, generatedAt) {
  const first = employee.punches?.[0];
  return first ? formatTimeRelativeTo(first.punched_at, snapshotDay(generatedAt)) : '';
}

export function formatAtHomePunches(employee, generatedAt) {
  return formatPunches(relativeToSnapshot(employee, generatedAt));
}

export function atHomePunchesTooltip(employee, generatedAt) {
  return punchesTooltip(relativeToSnapshot(employee, generatedAt));
}

// Same shape as Prenómina: one header row per department + one row per employee
export function buildAtHomeRows(departments = []) {
  return buildGridRows(departments);
}

export function buildAtHomeCsvFileName(generatedAt) {
  const value = dayjs(generatedAt);
  return `en-instalaciones-${value.format('YYYY-MM-DD')}-${value.format('HHmmss')}.csv`;
}
