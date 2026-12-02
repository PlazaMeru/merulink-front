import { useState } from 'react';

import { useGlobalData } from '../../../context/GlobalDataContext';
import { STATUS_OPTIONS, EVENT_TYPE_OPTIONS } from '../../../utils/StaticData/event-utils';

import LabelFieldForm from '../../Shared/LabelFieldForm';
import ErrorMessage from '../../Shared/ErrorMessage';
import ButtonCancel from '../../Shared/ButtonCancel';

// La plantilla es un snapshot del evento: solo se editan los datos del clon,
// nunca su categoría ni fechas/horas (no aplican a una plantilla).
const buildInitialForm = (template) => {
  const props = template?.event?.extendedProps ?? {};

  return {
    name: template?.name ?? '',
    title: template?.event?.title ?? '',
    locationId: props.location?.id ?? '',
    status: props.status ?? '',
    eventType: props.eventType ?? '',
    description: props.description ?? '',
    comments: props.comments ?? '',
    createAlert: !!props.createAlert,
    coloringDay: !!props.coloringDay,
  };
};

function EventTemplateEditModal({ template, onClose, onSave, submitting }) {
  const { locations = [] } = useGlobalData();
  const [form, setForm] = useState(() => buildInitialForm(template));
  const [errors, setErrors] = useState({});

  const setField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => (prev[field] ? { ...prev, [field]: null } : prev));
  };

  const handleSave = () => {
    const nextErrors = {};

    if (!form.name.trim()) nextErrors.name = 'El nombre de la plantilla es requerido';
    if (!form.title.trim()) nextErrors.title = 'El título del evento es requerido';

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onSave({
      name: form.name.trim(),
      title: form.title.trim(),
      location_id: form.locationId || null,
      extended_props: {
        status: form.status || null,
        event_type: form.eventType || null,
        description: form.description?.trim() || null,
        comments: form.comments?.trim() || null,
        create_alert: form.createAlert,
        coloring_day: form.coloringDay,
      },
    });
  };

  return (
    <div
      className="fixed inset-0 z-100 flex items-center justify-center p-4"
      onClick={() => !submitting && onClose()}
    >
      <div
        className="bg-[#2f3d44] border border-gray-800 rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => { if (e.key === 'Enter') e.preventDefault(); }}
      >
        <div className="p-6 border-b border-[#ffffff14]">
          <h3 className="text-lg font-bold text-white">Editar plantilla</h3>
          <p className="text-xs text-gray-400 mt-1">
            Los cambios se guardan solo en la plantilla, no en el evento original.
          </p>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Nombre de la plantilla */}
          <div className="flex flex-col gap-1">
            <LabelFieldForm field="Nombre de la plantilla" simbol="*" />
            <input
              type="text"
              className="input-dark"
              value={form.name}
              onChange={(e) => setField('name', e.target.value)}
            />
            {errors.name && <ErrorMessage msg={errors.name} />}
          </div>

          {/* Título del evento */}
          <div className="flex flex-col gap-1">
            <LabelFieldForm field="Título del evento" simbol="*" />
            <input
              type="text"
              className="input-dark"
              value={form.title}
              onChange={(e) => setField('title', e.target.value)}
            />
            {errors.title && <ErrorMessage msg={errors.title} />}
          </div>

          {/* Ubicación */}
          <div className="flex flex-col gap-1">
            <LabelFieldForm field="Ubicación" />
            <select
              className="input-dark"
              value={form.locationId}
              onChange={(e) => setField('locationId', e.target.value)}
            >
              <option className="bg-[#3c4042]" value="">Sin ubicación</option>
              {locations.map((location) => (
                <option className="bg-[#3c4042]" key={location.id} value={location.id}>
                  {location.area ?? location.referencePoint ?? `Ubicación ${location.id}`}
                </option>
              ))}
            </select>
          </div>

          {/* Estado */}
          <div className="flex flex-col gap-1">
            <LabelFieldForm field="Estado" />
            <select
              className="input-dark"
              value={form.status}
              onChange={(e) => setField('status', e.target.value)}
            >
              <option className="bg-[#3c4042]" value="">Sin estado</option>
              {STATUS_OPTIONS.map((status) => (
                <option className="bg-[#3c4042]" key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>
          </div>

          {/* Tipo de evento */}
          <div className="flex flex-col gap-1">
            <LabelFieldForm field="Tipo de evento" />
            <select
              className="input-dark"
              value={form.eventType}
              onChange={(e) => setField('eventType', e.target.value)}
            >
              <option className="bg-[#3c4042]" value="">Sin tipo</option>
              {EVENT_TYPE_OPTIONS.map((type) => (
                <option className="bg-[#3c4042]" key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>

          {/* Descripción */}
          <div className="flex flex-col gap-1 md:col-span-2">
            <LabelFieldForm field="Descripción" />
            <textarea
              rows={2}
              className="input-dark resize-none"
              value={form.description}
              onChange={(e) => setField('description', e.target.value)}
            />
          </div>

          {/* Comentarios */}
          <div className="flex flex-col gap-1 md:col-span-2">
            <LabelFieldForm field="Comentarios" />
            <textarea
              rows={2}
              className="input-dark resize-none"
              value={form.comments}
              onChange={(e) => setField('comments', e.target.value)}
            />
          </div>

          {/* Opciones */}
          <div className="flex items-center gap-6 md:col-span-2 flex-wrap">
            <label className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer">
              <input
                type="checkbox"
                checked={form.createAlert}
                onChange={(e) => setField('createAlert', e.target.checked)}
                className="w-4 h-4 rounded accent-blue-500"
              />
              Crear alerta
            </label>

            <label className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer">
              <input
                type="checkbox"
                checked={form.coloringDay}
                onChange={(e) => setField('coloringDay', e.target.checked)}
                className="w-4 h-4 rounded accent-blue-500"
              />
              Resaltar día
            </label>
          </div>
        </div>

        <div className="flex justify-end items-center gap-3 p-6 border-t border-[#ffffff14]">
          <ButtonCancel onClose={onClose} />

          <button
            type="button"
            onClick={handleSave}
            disabled={submitting}
            className={`px-4 py-2 rounded-lg text-sm font-bold text-white transition-all shadow-md
              ${submitting
                ? 'bg-[#00A4BC]/50 cursor-not-allowed text-gray-300'
                : 'bg-[#00A4BC] hover:bg-[#008b9f] active:scale-[0.98]'
              }`}
          >
            {submitting ? 'Guardando...' : 'Guardar cambios'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default EventTemplateEditModal;
