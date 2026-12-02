import { useState } from 'react';
import dayjs from 'dayjs';

import HighlightedEventModal from './viewers/HighlightedEventModal';
import LabelFieldForm from '../Shared/LabelFieldForm';

const formatRange = (event) => {
  if (!event?.start) return '';

  const start = dayjs(event.start);
  const end = event?.end ? dayjs(event.end) : null;

  const startLabel = event.all_day
    ? start.format('DD/MM/YYYY')
    : start.format('DD/MM/YYYY hh:mm A');

  if (!end || !end.isValid() || end.format('YYYY-MM-DD') === start.format('YYYY-MM-DD')) {
    return startLabel;
  }

  return `${startLabel} — ${end.format('DD/MM/YYYY')}`;
};

function HighlightedEvents({ events = [] }) {
  const [selectedEvent, setSelectedEvent] = useState(null);

  return (
    <div className="flex flex-col p-3 bg-[#2f3d44] rounded-md text-sm h-full">
       <LabelFieldForm field="Eventos destacados" dynamicClasses="mb-2" />

      {events.length === 0 ? (
        <span className="text-xs text-gray-400">No hay eventos destacados en esta quincena.</span>
      ) : (
        <ul className="flex flex-col gap-1 max-h-40 overflow-y-auto pr-1">
          {events.map((event, index) => (
            <li key={`${event.id ?? 'event'}-${index}`}>
              <button
                type="button"
                onClick={() => setSelectedEvent(event)}
                title="Ver detalle del evento"
                className="skip-style-btn w-full text-left px-2 py-1 rounded hover:bg-[#ffffff14] transition-colors"
              >
                <span className="block text-gray-200 truncate">{event.title}</span>
                <span className="block text-xs text-gray-400">{formatRange(event)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {selectedEvent && (
        <HighlightedEventModal event={selectedEvent} onClose={() => setSelectedEvent(null)} />
      )}
    </div>
  );
}

export default HighlightedEvents;
