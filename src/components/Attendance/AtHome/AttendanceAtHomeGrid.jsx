import { forwardRef, useImperativeHandle, useMemo, useRef } from 'react';
import { AgGridReact } from 'ag-grid-react';
import { AllCommunityModule, ModuleRegistry, themeQuartz } from 'ag-grid-community';
import {
  atHomePunchesTooltip,
  atHomeStateLabel,
  buildAtHomeCsvFileName,
  buildAtHomeRows,
  formatAtHomePunches,
  formatAtHomeSchedule,
  formatEntry,
} from '../../../utils/Attendance/at-home-utils';

ModuleRegistry.registerModules([AllCommunityModule]);

const GRID_THEME = themeQuartz.withParams({
  baseTheme: 'dark',
  accentColor: '#00A4BC',
  backgroundColor: '#535557',
  textColor: '#E0E0E0',
});

const LOCALE_TEXT = { noRowsToShow: 'No hay registros para mostrar', loadingOoo: 'Cargando datos...' };

// The department header spans the pinned identity columns (Nombre + Cédula)
const HEADER_SPAN = 2;

const isHeader = (params) => Boolean(params.data?.isDepartmentHeader);

// Missing uses the same red as "Falta" in Prenómina; out uses the review amber
const STATE_STYLES = {
  inside: { backgroundColor: 'rgba(34, 197, 94, 0.35)', color: '#fff' },
  missing: { backgroundColor: 'rgba(239, 68, 68, 0.35)', color: '#fff' },
  out: { backgroundColor: 'rgba(245, 158, 11, 0.35)', color: '#fff' },
};

const CENTERED = { textAlign: 'center' };

function buildColumnDefs(generatedAt) {
  // Column whose value comes from an employee-row formatter; department header rows stay empty
  const employeeColumn = (headerName, format, extra = {}) => ({
    headerName,
    valueGetter: (params) => (isHeader(params) ? '' : format(params.data)),
    ...extra,
  });

  return [
    {
      headerName: 'Nombre',
      pinned: 'left',
      width: 220,
      colSpan: (params) => (isHeader(params) ? HEADER_SPAN : 1),
      cellClass: (params) => (isHeader(params) ? 'subdept-header-name' : ''),
      valueGetter: (params) => (isHeader(params) ? params.data.departmentName : params.data.full_name),
    },
    employeeColumn('Cédula', (employee) => employee.ci, { pinned: 'left', width: 105 }),
    employeeColumn('Estado', (employee) => atHomeStateLabel(employee.state), {
      width: 140,
      cellStyle: (params) => (isHeader(params) ? null : (STATE_STYLES[params.data.state] ?? null)),
    }),
    employeeColumn('Horario', formatAtHomeSchedule, { width: 150 }),
    employeeColumn('Entrada', (employee) => formatEntry(employee, generatedAt), { width: 95, cellStyle: CENTERED }),
    employeeColumn('Marcajes', (employee) => formatAtHomePunches(employee, generatedAt), {
      flex: 1,
      minWidth: 200,
      tooltipValueGetter: (params) => (isHeader(params) ? null : atHomePunchesTooltip(params.data, generatedAt) || null),
    }),
  ];
}

const AttendanceAtHomeGrid = forwardRef(({ data }, ref) => {
  const gridRef = useRef(null);
  const generatedAt = data?.generated_at;

  const rowData = useMemo(() => buildAtHomeRows(data?.departments ?? []), [data]);
  const columnDefs = useMemo(() => buildColumnDefs(generatedAt), [generatedAt]);
  const defaultColDef = useMemo(() => ({ sortable: false, filter: false, resizable: true }), []);

  useImperativeHandle(ref, () => ({
    exportCsv: () => {
      if (!gridRef.current?.api || !generatedAt) return;
      gridRef.current.api.exportDataAsCsv({
        columnSeparator: ';',
        fileName: buildAtHomeCsvFileName(generatedAt),
      });
    },
  }), [generatedAt]);

  return (
    <div className="ag-theme-quartz w-full h-auto shadow-sm rounded-lg overflow-hidden">
      <AgGridReact
        ref={gridRef}
        rowData={rowData}
        columnDefs={columnDefs}
        defaultColDef={defaultColDef}
        getRowId={(params) => params.data.rowId}
        rowClassRules={{ 'subdept-header-row': isHeader }}
        getRowHeight={(params) => (isHeader(params) ? 30 : undefined)}
        theme={GRID_THEME}
        localeText={LOCALE_TEXT}
        tooltipShowDelay={0}
        suppressCellFocus
        domLayout="autoHeight"
      />
    </div>
  );
});

AttendanceAtHomeGrid.displayName = 'AttendanceAtHomeGrid';

export default AttendanceAtHomeGrid;
