import {
  formatHistoryDateTime,
  formatHistoryDetail,
  historyActionLabel,
} from '../../../utils/Attendance/punch-edit-utils.js';

export default function PunchHistory({ history, date }) {
  if (!history.length) {
    return <p className="text-sm text-gray-300 py-2">Sin cambios registrados para este día.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-left">
        <thead className="text-xs text-gray-300 uppercase border-b border-white/10">
          <tr>
            <th className="px-3 py-2">Fecha y hora</th>
            <th className="px-3 py-2">Usuario</th>
            <th className="px-3 py-2">Acción</th>
            <th className="px-3 py-2">Detalle</th>
            <th className="px-3 py-2">Motivo</th>
          </tr>
        </thead>
        <tbody>
          {history.map((entry) => (
            <tr key={entry.id} className="border-b border-white/5 align-top">
              <td className="px-3 py-2 whitespace-nowrap">{formatHistoryDateTime(entry.created_at)}</td>
              <td className="px-3 py-2">{entry.user_name || '—'}</td>
              <td className="px-3 py-2">{historyActionLabel(entry.action)}</td>
              <td className="px-3 py-2 whitespace-nowrap">{formatHistoryDetail(entry, date)}</td>
              <td className="px-3 py-2 text-gray-300">{entry.reason}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
