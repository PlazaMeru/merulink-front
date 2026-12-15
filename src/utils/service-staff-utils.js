import dayjs from 'dayjs';

// Personal de servicio: el backend lo devuelve en camelCase (employeeId, shortDescription)
export const prepareServiceStaffForForm = (serviceStaff) => {
  return (serviceStaff ?? []).map((row) => ({
    employeeId: row.employeeId,
    shortDescription: row.shortDescription ?? '',
  }));
};

// Nombre completo para mostrar: Nombre + Segundo nombre + Apellido + Segundo apellido
export const employeeFullName = (employee) =>
  [employee?.firstName, employee?.secondName, employee?.lastName, employee?.secondLastName]
    .filter(Boolean)
    .join(' ');

// Solo empleados activos: sin fecha de retiro o con retiro posterior a hoy
export const isActiveEmployee = (employee) => {
  const retireDate = employee?.latestPeriod?.retireDate;
  return !retireDate || dayjs(retireDate).isAfter(dayjs(), 'day');
};

// Alfabético por nombre completo
export const sortEmployeesByName = (employees) =>
  [...employees].sort((a, b) =>
    employeeFullName(a).localeCompare(employeeFullName(b), 'es', { sensitivity: 'base' })
  );
