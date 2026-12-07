import { getBankingYearOptions } from "../../../utils/date-utils";

import LabelFieldForm from "../../Shared/LabelFieldForm";

// Selector de año de Lunes Bancarios (se reutiliza en el listado y en el formulario)
function BankingYearSelect({ year, onYearChange }) {

  const yearOptions = getBankingYearOptions();
  const selectedYear = year ?? new Date().getFullYear();

  return (
    <div className="flex items-center gap-2">
      <LabelFieldForm field="Año" dynamicClasses="text-sm! mt-0!" />
      <select
        aria-label="Año del calendario de lunes bancarios"
        className="input-dark w-28 text-center"
        value={selectedYear}
        onChange={(e) => onYearChange?.(Number(e.target.value))}
      >
        {yearOptions.map((option) => (
          <option key={option} value={option}>{option}</option>
        ))}
      </select>
    </div>
  );
}

export default BankingYearSelect;
