import { forwardRef, useImperativeHandle, useMemo, useRef } from 'react';
import { AgGridReact } from 'ag-grid-react';
import { AllCommunityModule, ModuleRegistry, themeQuartz } from 'ag-grid-community';
import {
  buildQueryCsvFileName,
  buildQueryRows,
  formatDayWithWeekday,
  formatMethod,
  formatPunches,
  formatSchedule,
  formatSpan,
  formatTimeRelativeTo,
  punchesTooltip,
  spanTooltip,
  statusLabel,
} from '../../../utils/Attendance/attendance-query-utils';

ModuleRegistry.registerModules([AllCommunityModule]);

const GRID_THEME = themeQuartz.withParams({
  baseTheme: 'dark',
  accentColor: '#00A4BC',
  backgroundColor: '#535557',
  textColor: '#E0E0E0',
});

const LOCALE_TEXT = { noRowsToShow: 'No hay registros para mostrar', loadingOoo: 'Cargando datos...' };

// The department header spans the pinned identity columns (Fecha + Nombre)
const HEADER_SPAN = 2;

const isHeader = (params) => Boolean(params.data?.isDepartmentHeader);

// Same colors as Prenómina
const REVIEW_STYLE = { backgroundColor: 'rgba(245, 158, 11, 0.35)', color: '#fff' };
const ABSENT_STYLE = { backgroundColor: 'rgba(239, 68, 68, 0.35)', color: '#fff' };

function rowStyle(params) {
  if (isHeader(params) || !params.data) return undefined;
  if (params.data.needs_review) return REVIEW_STYLE;
  if (params.data.status === 'absent') return ABSENT_STYLE;
  return undefined;
}

// Column whose value comes from a day-row formatter; department header rows stay empty
function dayColumn(headerName, format, extra = {}) {
  return {
    headerName,
    valueGetter: (params) => (isHeader(params) ? '' : format(params.data)),
    ...extra,
  };
}

const CENTERED = { textAlign: 'center' };

const COLUMN_DEFS = [
  {
    headerName: 'Fecha',
    pinned: 'left',
    width: 130,
    colSpan: (params) => (isHeader(params) ? HEADER_SPAN : 1),
    cellClass: (params) => (isHeader(params) ? 'subdept-header-name' : ''),
    valueGetter: (params) => (isHeader(params) ? params.data.departmentName : formatDayWithWeekday(params.data.date)),
  },
  dayColumn('Nombre', (day) => day.full_name, { pinned: 'left', width: 200 }),
  dayColumn('Cédula', (day) => day.ci, { width: 105 }),
  dayColumn('Horario', formatSchedule, { width: 150 }),
  dayColumn('Entrada', (day) => formatTimeRelativeTo(day.check_in, day.date), { width: 95, cellStyle: CENTERED }),
  dayColumn('Salida', (day) => formatTimeRelativeTo(day.check_out, day.date), { width: 95, cellStyle: CENTERED }),
  dayColumn('Horas totales', formatSpan, {
    width: 115,
    headerTooltip: 'Desde el primer hasta el último marcaje',
    tooltipValueGetter: (params) => (isHeader(params) ? null : spanTooltip(params.data)),
    cellStyle: CENTERED,
  }),
  dayColumn('Marcajes', formatPunches, {
    width: 200,
    tooltipValueGetter: (params) => (isHeader(params) ? null : punchesTooltip(params.data) || null),
  }),
  dayColumn('Método', formatMethod, { width: 170 }),
  dayColumn('Estado', (day) => statusLabel(day.status), { width: 115 }),
];

const AttendanceQueryGrid = forwardRef(({ data }, ref) => {
  const gridRef = useRef(null);

  const rowData = useMemo(() => buildQueryRows(data?.departments ?? []), [data]);
  const defaultColDef = useMemo(() => ({ sortable: false, filter: false, resizable: true }), []);

  useImperativeHandle(ref, () => ({
    exportCsv: () => {
      if (!gridRef.current?.api || !data) return;
      gridRef.current.api.exportDataAsCsv({
        columnSeparator: ';',
        fileName: buildQueryCsvFileName(data.start, data.end),
        // headerTooltip on "Horas totales" is an explanation, not a name: always export the plain header
        processHeaderCallback: (params) => params.column.getColDef().headerName,
      });
    },
  }), [data]);

  return (
    <div className="ag-theme-quartz w-full h-auto shadow-sm rounded-lg overflow-hidden">
      <AgGridReact
        ref={gridRef}
        rowData={rowData}
        columnDefs={COLUMN_DEFS}
        defaultColDef={defaultColDef}
        getRowId={(params) => params.data.rowId}
        rowClassRules={{ 'subdept-header-row': isHeader }}
        getRowHeight={(params) => (isHeader(params) ? 30 : undefined)}
        getRowStyle={rowStyle}
        theme={GRID_THEME}
        localeText={LOCALE_TEXT}
        tooltipShowDelay={0}
        suppressCellFocus
        domLayout="autoHeight"
      />
    </div>
  );
});

AttendanceQueryGrid.displayName = 'AttendanceQueryGrid';

export default AttendanceQueryGrid;
