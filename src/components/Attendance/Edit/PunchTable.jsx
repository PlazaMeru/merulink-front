import { formatTimeRelativeTo } from '../../../utils/Attendance/attendance-query-utils.js';
import { punchOriginLabel, replacedPunchTime, voidTooltip } from '../../../utils/Attendance/punch-edit-utils.js';

const ACTION_CLASSES = 'px-2 py-1 text-xs rounded border border-white/10 hover:bg-white/10 transition-colors disabled:opacity-50';

// `punches` must already be sorted chronologically
export default function PunchTable({ punches, date, disabled, onCorrect, onVoid }) {
  if (!punches.length) {
    return <p className="text-sm text-gray-300 py-4 text-center">No hay marcajes para este día.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-left">
        <thead className="text-xs text-gray-300 uppercase border-b border-white/10">
          <tr>
            <th className="px-3 py-2">Hora</th>
            <th className="px-3 py-2">Origen</th>
            <th className="px-3 py-2">Estado</th>
            <th className="px-3 py-2">Observación</th>
            <th className="px-3 py-2 text-right">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {punches.map((punch) => {
            const replaces = replacedPunchTime(punch, punches, date);
            return (
              <tr
                key={punch.id}
                className={`border-b border-white/5 ${punch.voided ? 'opacity-50 line-through' : ''}`}
                title={voidTooltip(punch)}
              >
                <td className="px-3 py-2 font-medium">{formatTimeRelativeTo(punch.punched_at, date)}</td>
                <td className="px-3 py-2">{punchOriginLabel(punch)}</td>
                <td className="px-3 py-2">{punch.voided ? 'Anulado' : 'Activo'}</td>
                <td className="px-3 py-2 text-gray-300">{replaces ? `Reemplaza a ${replaces}` : ''}</td>
                <td className="px-3 py-2">
                  {!punch.voided && (
                    <div className="flex justify-end gap-2">
                      <button type="button" className={ACTION_CLASSES} onClick={() => onCorrect(punch)} disabled={disabled}>
                        Corregir
                      </button>
                      <button
                        type="button"
                        className={`${ACTION_CLASSES} text-red-300`}
                        onClick={() => onVoid(punch)}
                        disabled={disabled}
                      >
                        Anular
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
