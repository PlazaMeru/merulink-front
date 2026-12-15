import { employeeFullName } from "../../../utils/service-staff-utils";

import LabelFieldForm from "../../Shared/LabelFieldForm";
import ErrorMessage from "../../Shared/ErrorMessage";
import ButtonTrash from '../../Shared/ButtonTrash';

function ServiceStaffItem({ index, register, errors, viewMode, disabledClasses, removeStaff, employeeId, employees }) {

  const employee = employees?.find((item) => Number(item.id) === Number(employeeId));
  const employeeName = employee ? employeeFullName(employee) : `Empleado #${employeeId}`;
  const rowError = errors?.serviceStaff?.[index];

  return (
    <div className="w-full div-border mb-4 relative">
      {!viewMode && (
        <div className="absolute top-2 right-2 z-10">
          <ButtonTrash disabled={viewMode} remove={removeStaff} index={index} dynamicClasses={disabledClasses} />
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mt-7">

        <LabelFieldForm field="Empleado" />
        <div className="flex items-center text-white font-medium">{employeeName}</div>

        <LabelFieldForm field="Descripción corta" />
        <div>
          <input
            readOnly={viewMode}
            type="text"
            {...register(`serviceStaff.${index}.shortDescription`)}
            className={`input-dark ${disabledClasses}`}
          />
          {rowError?.shortDescription && <ErrorMessage msg={rowError.shortDescription.message} />}
        </div>
      </div>
    </div>
  );
}

export default ServiceStaffItem;
