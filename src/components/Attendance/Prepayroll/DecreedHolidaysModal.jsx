import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import ButtonCancel from '../../Shared/ButtonCancel';
import LabelFieldForm from '../../Shared/LabelFieldForm';
import ErrorMessage from '../../Shared/ErrorMessage';
import LoadingSpinner from '../../Shared/LoadingSpinner';
import { useDecreedHolidays } from './useDecreedHolidays';
import {
  DECREED_TITLE_MAX_LENGTH,
  formatDecreedDate,
  validateDecreedHolidayForm,
} from '../../../utils/Attendance/prepayroll-utils.js';

/**
 * Lists, adds and deletes the decreed non-working days, styled like PunchFormModal.
 * The parent mounts it only while open; onChanged runs after every create/delete so the
 * prenómina can be reloaded (decreed days count as holidays).
 */
export default function DecreedHolidaysModal({ onClose, onChanged }) {
  const { holidays, loading, saving, createHoliday, deleteHoliday } = useDecreedHolidays();
  const [date, setDate] = useState('');
  const [title, setTitle] = useState('');
  const [errors, setErrors] = useState({});
  const [confirmingId, setConfirmingId] = useState(null);

  const handleCreate = async () => {
    if (saving) return;
    const formErrors = validateDecreedHolidayForm({ date, title });
    setErrors(formErrors);
    if (Object.keys(formErrors).length) return;

    const { ok, fieldErrors } = await createHoliday({ date, title: title.trim() });
    setErrors(fieldErrors);
    if (!ok) return;
    setDate('');
    setTitle('');
    onChanged();
  };

  const handleDelete = async (id) => {
    if (saving) return;
    const { ok } = await deleteHoliday(id);
    setConfirmingId(null);
    if (ok) onChanged();
  };

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#2f3d44] border border-gray-800 p-6 rounded-xl shadow-2xl max-w-lg w-full mx-4 max-h-[90vh] overflow-y-auto animate-in zoom-in duration-200">
        <h3 className="text-lg font-bold text-white mb-3">Días decretados</h3>
        <p className="text-gray-400 text-sm mb-4 text-justify">
          Días no laborables decretados por el gobierno. Cuentan como feriados en la prenómina.
        </p>

        <div className="space-y-4 mb-5">
          <div>
            <LabelFieldForm field="Fecha" simbol="*" dynamicClasses="text-sm! mb-1.5" />
            <input
              type="date"
              value={date}
              onChange={(event) => {
                setDate(event.target.value);
                setErrors((prev) => ({ ...prev, date: '' }));
              }}
              className="input-dark"
            />
            {errors.date && <ErrorMessage msg={errors.date} />}
          </div>

          <div>
            <LabelFieldForm field="Motivo" simbol="*" dynamicClasses="text-sm! mb-1.5" />
            <input
              type="text"
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);
                setErrors((prev) => ({ ...prev, title: '' }));
              }}
              maxLength={DECREED_TITLE_MAX_LENGTH}
              placeholder="Ej.: Día no laborable por decreto presidencial"
              className="input-dark"
            />
            {errors.title && <ErrorMessage msg={errors.title} />}
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleCreate}
              disabled={saving}
              className="skip-style-btn rounded-lg p-2 text-white font-medium bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50"
            >
              {saving ? 'Enviando...' : 'Agregar'}
            </button>
          </div>
        </div>

        <div className="mb-5">
          <h4 className="text-sm font-bold text-gray-200 mb-2">Registrados</h4>
          {loading ? (
            <LoadingSpinner />
          ) : holidays.length === 0 ? (
            <p className="text-gray-400 text-sm">No hay días decretados registrados.</p>
          ) : (
            <ul className="divide-y divide-white/10 border border-white/10 rounded-lg">
              {holidays.map((holiday) => (
                <li key={holiday.id} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
                  <div className="min-w-0">
                    <p className="text-gray-100 font-medium">{formatDecreedDate(holiday.date)}</p>
                    <p className="text-gray-400 wrap-break-word">{holiday.title}</p>
                  </div>
                  {confirmingId === holiday.id ? (
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-gray-300">¿Eliminar?</span>
                      <button
                        type="button"
                        onClick={() => handleDelete(holiday.id)}
                        disabled={saving}
                        className="skip-style-btn rounded px-2 py-1 text-white bg-red-600 hover:bg-red-700 disabled:opacity-50"
                      >
                        Sí
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmingId(null)}
                        disabled={saving}
                        className="px-2 py-1 text-gray-400 hover:text-white transition-colors"
                      >
                        No
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmingId(holiday.id)}
                      disabled={saving}
                      title="Eliminar"
                      className="p-2 rounded text-red-400 hover:bg-white/10 transition-colors disabled:opacity-50 shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex justify-end">
          <ButtonCancel onClose={onClose} text="Cerrar" />
        </div>
      </div>
    </div>
  );
}
