import dayjs from 'dayjs';

import { EVENT_TYPE_OPTIONS } from '../../../utils/StaticData/event-utils';
import { getPlainText } from '../../../utils/text-utils';

import ButtonCancel from '../../Shared/ButtonCancel';

const formatDate = (value, allDay) => {
  if (!value) return null;

  const date = dayjs(value);
  if (!date.isValid()) return null;

  return allDay ? date.format('DD/MM/YYYY') : date.format('DD/MM/YYYY hh:mm A');
};

const eventTypeLabel = (value) =>
  EVENT_TYPE_OPTIONS.find((option) => option.value === value)?.label ?? null;

function HighlightedEventModal({ event, onClose }) {
  // Campos opcionales: feriados y eventos de Google no traen todos los valores
  const rows = [
    
    { label: 'Ubicación', value: event?.location },
    { label: 'Fecha de inicio', value: formatDate(event?.start, event?.all_day) },
    {
      label: 'Fecha de fin',
      value: event?.end && event?.end !== event?.start
        ? formatDate(event.end, event.all_day)
        : null,
    },
    { label: 'Estado', value: event?.status },
    { label: 'Tipo de evento', value: eventTypeLabel(event?.event_type) },
    { label: 'Día no laborable', value: event?.non_working ? 'Sí' : null },
    { label: 'Descripción', value: getPlainText(event?.description), wide: true },
    { label: 'Comentarios', value: getPlainText(event?.comments), wide: true },
    { label: 'Categoría', value: event?.category },
  ].filter((row) => row.value !== null && row.value !== undefined && row.value !== '');

  return (
    <div
      className="fixed inset-0 z-100 flex items-center justify-center bg-black/60 p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#2f3d44] border border-gray-800 rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-5 border-b border-[#ffffff14]">
          <h3 className="text-base font-bold text-white">{event?.title}</h3>
          <p className="text-xs text-gray-400 mt-1">Detalle del evento</p>
        </div>

        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 items-start">
          {rows.length === 0 ? (
            <span className="text-sm text-gray-400 sm:col-span-2">Este evento no tiene datos adicionales.</span>
          ) : (
            rows.map((row) => (
              <div
                key={row.label}
                className={`flex items-baseline gap-2 min-w-0 ${row.wide ? 'sm:col-span-2' : ''}`}
              >
                <span className="text-xs font-bold text-[#00A4BC] shrink-0">{row.label}:</span>
                <span
                  className={`text-sm text-gray-200 wrap-break-word min-w-0 ${row.wide ? 'whitespace-pre-line' : ''}`}
                >
                  {row.value}
                </span>
              </div>
            ))
          )}
        </div>

        <div className="flex justify-end p-5 border-t border-[#ffffff14]">
          <ButtonCancel onClose={onClose} text="Cerrar" />
        </div>
      </div>
    </div>
  );
}

export default HighlightedEventModal;
