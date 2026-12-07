import dayjs from 'dayjs';

// Times come from the API as hotel-local "Y-m-d H:i:s", so plain string comparison orders them correctly

// Oldest last sync among the devices (conservative); null when any device has never synced
export function oldestLastSync(devices) {
  if (!devices?.length) return null;
  if (devices.some((device) => !device.last_sync_at)) return null;
  return devices.map((device) => device.last_sync_at).sort()[0];
}

// True once every device finished a full sync after the request was made
export function allSyncedSince(devices, requestedAt) {
  if (!devices?.length || !requestedAt) return false;
  return devices.every((device) => device.last_sync_at && device.last_sync_at >= requestedAt);
}

// "Y-m-d H:i:s" → "dd/mm/yyyy HH:mm"
export function formatSyncDateTime(value) {
  return value ? dayjs(value).format('DD/MM/YYYY HH:mm') : '';
}

// One line per device, for the tooltip
export function syncDevicesTooltip(devices) {
  return (devices ?? [])
    .map((device) => `${device.name}: ${formatSyncDateTime(device.last_sync_at) || 'sin registro'}`)
    .join('\n');
}
