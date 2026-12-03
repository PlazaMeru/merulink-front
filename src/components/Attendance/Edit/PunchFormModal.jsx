import { useState } from 'react';
import ButtonCancel from '../../Shared/ButtonCancel';
import LabelFieldForm from '../../Shared/LabelFieldForm';
import ErrorMessage from '../../Shared/ErrorMessage';
import { REASON_MAX_LENGTH, validatePunchForm } from '../../../utils/Attendance/punch-edit-utils.js';

/**
 * Modal for the three punch actions, styled like the employee ChangeStatusModal.
 *
 * - withDateTime = true (add / correct): asks for the date-time and the reason.
 * - withDateTime = false (void): confirmation message plus the reason.
 *
 * The parent mounts it only while open, so every opening starts with a fresh form.
 * onConfirm receives { dateTime, reason } (raw datetime-local value, trimmed reason).
 */
export default function PunchFormModal({
  title,
  message,
  confirmText,
  danger = false,
  withDateTime = true,
  initialDateTime = '',
  saving,
  onClose,
  onConfirm,
}) {
  const [dateTime, setDateTime] = useState(initialDateTime);
  const [reason, setReason] = useState('');
  const [errors, setErrors] = useState({});

  const handleConfirm = () => {
    if (saving) return;
    const formErrors = validatePunchForm({ dateTime, reason, withDateTime });
    setErrors(formErrors);
    if (Object.keys(formErrors).length) return;
    onConfirm({ dateTime, reason: reason.trim() });
  };

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#2f3d44] border border-gray-800 p-6 rounded-xl shadow-2xl max-w-md w-full mx-4 max-h-[90vh] overflow-y-auto animate-in zoom-in duration-200">
        <h3 className="text-lg font-bold text-white mb-3">{title}</h3>
        {message && <p className="text-gray-400 text-sm mb-4 text-justify">{message}</p>}

        <div className="space-y-4 mb-5">
          {withDateTime && (
            <div>
              <LabelFieldForm field="Fecha y hora" simbol="*" dynamicClasses="text-sm! mb-1.5" />
              <input
                type="datetime-local"
                value={dateTime}
                onChange={(event) => {
                  setDateTime(event.target.value);
                  setErrors((prev) => ({ ...prev, dateTime: '' }));
                }}
                className="input-dark"
              />
              {errors.dateTime && <ErrorMessage msg={errors.dateTime} />}
            </div>
          )}

          <div>
            <LabelFieldForm field="Motivo" simbol="*" dynamicClasses="text-sm! mb-1.5" />
            <textarea
              value={reason}
              onChange={(event) => {
                setReason(event.target.value);
                setErrors((prev) => ({ ...prev, reason: '' }));
              }}
              rows={2}
              maxLength={REASON_MAX_LENGTH}
              placeholder="Explique por qué se hace este cambio..."
              className="input-dark resize-y"
            />
            {errors.reason && <ErrorMessage msg={errors.reason} />}
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <ButtonCancel onClose={onClose} />
          <button
            type="button"
            onClick={handleConfirm}
            disabled={saving}
            className={`skip-style-btn rounded-lg p-2 text-white font-medium disabled:opacity-50
              ${danger ? 'bg-red-600 hover:bg-red-700' : 'bg-emerald-600 hover:bg-emerald-700'}`}
          >
            {saving ? 'Enviando...' : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
