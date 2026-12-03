import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { useAttendanceEdit } from '../../../context/AttendanceEditContext';
import { formatTimeRelativeTo, today } from '../../../utils/Attendance/attendance-query-utils.js';
import {
  defaultPunchDateTime,
  sortPunches,
  toApiDateTime,
  toInputDateTime,
} from '../../../utils/Attendance/punch-edit-utils.js';

import ProtectedElement from '../../Shared/ProtectedElement';
import HasPermission from '../../Shared/HasPermission';
import TitleHeader from '../../Shared/TitleHeader';
import LoadingSpinner from '../../Shared/LoadingSpinner';
import AttendanceEditFilter from './AttendanceEditFilter';
import AttendanceDaySummary from './AttendanceDaySummary';
import PunchTable from './PunchTable';
import PunchHistory from './PunchHistory';
import PunchFormModal from './PunchFormModal';

const BUTTON_CLASSES = 'flex items-center gap-2 px-3 py-2 rounded border border-white/10 hover:bg-white/10 transition-colors disabled:opacity-50';

function AttendanceEdit() {
  const {
    employees, loadingEmployees, data, loading, saving, loadDay, createPunch, correctPunch, voidPunch,
  } = useAttendanceEdit();
  const [departmentId, setDepartmentId] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [date, setDate] = useState(today);
  // { type: 'create' | 'correct' | 'void', punch? } while a modal is open
  const [modal, setModal] = useState(null);

  useEffect(() => {
    loadDay({ employeeId, date });
  }, [employeeId, date, loadDay]);

  // Ignore a day still on screen for a previous employee/date while the new one loads
  const isCurrent = data && String(data.employee?.id) === String(employeeId) && data.date === date;
  const punches = isCurrent ? sortPunches(data.punches) : [];

  const closeModal = () => setModal(null);

  const handleConfirm = async ({ dateTime, reason }) => {
    let ok = false;
    if (modal.type === 'create') {
      ok = await createPunch({ employeeId: Number(employeeId), punchedAt: toApiDateTime(dateTime), reason });
    } else if (modal.type === 'correct') {
      ok = await correctPunch({ punchId: modal.punch.id, punchedAt: toApiDateTime(dateTime), reason });
    } else {
      ok = await voidPunch({ punchId: modal.punch.id, reason });
    }

    if (ok) {
      closeModal();
      loadDay({ employeeId, date });
    }
  };

  const modalProps = {
    create: {
      title: 'Agregar marcaje',
      message: 'Se registrará un marcaje manual para este empleado.',
      confirmText: 'Agregar',
      initialDateTime: defaultPunchDateTime(date),
    },
    correct: {
      title: 'Corregir marcaje',
      message: modal?.punch
        ? `El marcaje de las ${formatTimeRelativeTo(modal.punch.punched_at, date)} quedará anulado y se creará uno manual con la nueva hora.`
        : '',
      confirmText: 'Corregir',
      initialDateTime: toInputDateTime(modal?.punch?.punched_at),
    },
    void: {
      title: 'Anular marcaje',
      message: modal?.punch
        ? `¿Está seguro que desea anular el marcaje de las ${formatTimeRelativeTo(modal.punch.punched_at, date)}? Dejará de contar para la asistencia.`
        : '',
      confirmText: 'Anular',
      danger: true,
      withDateTime: false,
    },
  };

  return (
    <div className="main-data-cont table-container">
      <div className="titles-table">
        <TitleHeader title="Modificar marcajes" />
        {employeeId && (
          <HasPermission permissions={['create-attendances']}>
            <button
              type="button"
              className={BUTTON_CLASSES}
              onClick={() => setModal({ type: 'create' })}
              disabled={loading || saving || !isCurrent}
            >
              <Plus className="w-4 h-4" /> Agregar marcaje
            </button>
          </HasPermission>
        )}
      </div>

      <AttendanceEditFilter
        employees={employees}
        loadingEmployees={loadingEmployees}
        departmentId={departmentId}
        employeeId={employeeId}
        date={date}
        onDepartmentChange={setDepartmentId}
        onEmployeeChange={setEmployeeId}
        onDateChange={setDate}
      />

      {!employeeId && (
        <p className="text-sm text-gray-300">Seleccione un empleado para ver y modificar sus marcajes.</p>
      )}

      {employeeId && loading && <LoadingSpinner />}

      {employeeId && !loading && isCurrent && (
        <div className="flex flex-col gap-4">
          <AttendanceDaySummary employee={data.employee} date={date} day={data.day} />

          <section className="p-3 rounded-lg bg-[#535557]">
            <h3 className="text-base font-semibold mb-2">Marcajes</h3>
            <PunchTable
              punches={punches}
              date={date}
              disabled={saving}
              onCorrect={(punch) => setModal({ type: 'correct', punch })}
              onVoid={(punch) => setModal({ type: 'void', punch })}
            />
          </section>

          <section className="p-3 rounded-lg bg-[#535557]">
            <h3 className="text-base font-semibold mb-2">Historial</h3>
            <PunchHistory history={data.history ?? []} date={date} />
          </section>
        </div>
      )}

      {modal && (
        <PunchFormModal
          {...modalProps[modal.type]}
          saving={saving}
          onClose={closeModal}
          onConfirm={handleConfirm}
        />
      )}
    </div>
  );
}

export default function AttendanceEditPage() {
  return (
    <main className="flex-1 rounded p-4 min-h-[60vh]">
      <ProtectedElement permission="edit-attendances" element={<AttendanceEdit />} />
    </main>
  );
}
