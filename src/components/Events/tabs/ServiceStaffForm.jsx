import { useEffect, useState, useRef } from "react";
import { useFormContext, useFieldArray } from "react-hook-form";

import { useEvents } from "../../../context/EventContext";
import { employeeFullName } from "../../../utils/service-staff-utils";

import LabelFieldForm from "../../Shared/LabelFieldForm";
import ServiceStaffItem from "./ServiceStaffItem";

function ServiceStaffForm({ viewMode, dynamicClasses }) {

  // Extrae del contexto global del formulario
  const { register, control, watch, formState: { errors } } = useFormContext();

  const { fields, append, remove } = useFieldArray({
    control,
    name: "serviceStaff",
  });

  const { staffEmployees, loadingStaffEmployees, loadStaffEmployees } = useEvents();

  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');
  const employeesRequested = useRef(false);

  useEffect(() => {
    if (employeesRequested.current) return;
    employeesRequested.current = true;

    if (staffEmployees.length === 0) {
      loadStaffEmployees();
    }
  }, [loadStaffEmployees, staffEmployees.length]);

  // Empleados ya seleccionados: desaparecen del selector hasta que se eliminen
  const serviceStaff = watch('serviceStaff') ?? [];
  const takenIds = serviceStaff.map((row) => Number(row?.employeeId));
  const availableEmployees = staffEmployees.filter((employee) => !takenIds.includes(Number(employee.id)));

  const handleAddEmployee = (e) => {
    const value = e.target.value;
    setSelectedEmployeeId(value);

    const employeeId = Number(value);
    if (!employeeId) return;

    append({ employeeId, shortDescription: '' });
    setSelectedEmployeeId('');
  };

  return (
    <div className="w-full">
      <div className="flex flex-row justify-between pt-3 pl-3 pr-3 rounded-t-xl mb-2 bg-field">
        <LabelFieldForm field="Personal de servicio" />
      </div>

      {!viewMode && (
        <div className="mb-4 pl-3 pr-3">
          <div className="flex flex-col md:flex-row md:items-center gap-2">
            <LabelFieldForm field="Empleado" dynamicClasses="text-sm! md:mb-3" />
            <select
              className={`input-dark md:max-w-md ${dynamicClasses}`}
              value={selectedEmployeeId}
              onChange={handleAddEmployee}
              disabled={loadingStaffEmployees || availableEmployees.length === 0}
            >
              <option className="bg-[#3c4042]" value="">
                {loadingStaffEmployees
                  ? 'Cargando empleados...'
                  : availableEmployees.length === 0
                    ? 'Sin empleados disponibles'
                    : 'Seleccionar empleado...'}
              </option>
              {availableEmployees.map((employee) => (
                <option className="bg-[#3c4042]" key={employee.id} value={employee.id}>
                  {employeeFullName(employee)}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-3">
        {fields.map((item, index) => (
          <ServiceStaffItem
            key={item.id}
            index={index}
            register={register}
            errors={errors}
            viewMode={viewMode}
            disabledClasses={dynamicClasses}
            removeStaff={remove}
            employeeId={item.employeeId}
            employees={staffEmployees}
          />
        ))}
      </div>
    </div>
  );
}

export default ServiceStaffForm;