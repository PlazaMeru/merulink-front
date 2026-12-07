import { forwardRef, useImperativeHandle, useMemo, useRef } from 'react';
import { AgGridReact } from 'ag-grid-react';
import { AllCommunityModule, ModuleRegistry, themeQuartz } from 'ag-grid-community';
import {
  buildCsvFileName,
  buildGridRows,
  dayCellLabel,
  dayTooltip,
  formatMinutes,
  formatShortDay,
  getWeekDates,
  isWorkedDay,
} from '../../../utils/Attendance/prepayroll-utils';

ModuleRegistry.registerModules([AllCommunityModule]);

const GRID_THEME = themeQuartz.withParams({
  baseTheme: 'dark',
  accentColor: '#00A4BC',
  backgroundColor: '#535557',
  textColor: '#E0E0E0',
});

const LOCALE_TEXT = { noRowsToShow: 'No hay registros para mostrar', loadingOoo: 'Cargando datos...' };

// Las columnas pinned de identificación ocupan 3 columnas en la fila cabecera de departamento
const HEADER_SPAN = 3;

const isHeader = (params) => Boolean(params.data?.isDepartmentHeader);

function dayCellStyle(day) {
  const base = { textAlign: 'center' };
  if (!day) return base;
  if (day.needs_review) return { ...base, backgroundColor: 'rgba(245, 158, 11, 0.35)', color: '#fff' };
  if (day.status === 'absent') return { ...base, backgroundColor: 'rgba(239, 68, 68, 0.35)', color: '#fff' };
  if ((day.is_holiday || day.is_sunday) && isWorkedDay(day)) return { ...base, backgroundColor: 'rgba(0, 164, 188, 0.18)' };
  return base;
}

// Encabezado corto en pantalla para que los totales quepan; el nombre completo va en el tooltip y en el CSV
function totalColumn(headerName, fullName, field, width = 68) {
  return {
    headerName,
    headerTooltip: fullName,
    width,
    valueGetter: (params) => (isHeader(params) ? '' : params.data[field]),
    cellStyle: { textAlign: 'center' },
  };
}

function buildColumnDefs(weekDates) {
  const identityColumns = [
    {
      headerName: 'N° empleado',
      pinned: 'left',
      width: 100,
      colSpan: (params) => (isHeader(params) ? HEADER_SPAN : 1),
      cellClass: (params) => (isHeader(params) ? 'subdept-header-name' : ''),
      valueGetter: (params) => (isHeader(params) ? params.data.departmentName : params.data.num_employee),
    },
    { headerName: 'Cédula', pinned: 'left', width: 105, valueGetter: (params) => (isHeader(params) ? '' : params.data.ci) },
    { headerName: 'Nombre', pinned: 'left', width: 200, valueGetter: (params) => (isHeader(params) ? '' : params.data.full_name) },
  ];

  const dayColumns = weekDates.map((date) => ({
    headerName: formatShortDay(date),
    colId: `day-${date}`,
    width: 80,
    valueGetter: (params) => (isHeader(params) ? '' : dayCellLabel(params.data.daysByDate?.[date])),
    tooltipValueGetter: (params) => (isHeader(params) ? null : dayTooltip(params.data.daysByDate?.[date])),
    cellStyle: (params) => (isHeader(params) ? null : dayCellStyle(params.data.daysByDate?.[date])),
  }));

  const totalColumns = [
    totalColumn('Días', 'Días totales', 'total_days'),
    totalColumn('Trab.', 'Trabajados', 'worked_days'),
    {
      headerName: 'Horas',
      headerTooltip: 'Horas',
      width: 75,
      valueGetter: (params) => (isHeader(params) ? '' : formatMinutes(params.data.worked_minutes)),
      cellStyle: { textAlign: 'center' },
    },
    totalColumn('Diur.', 'Diurnos', 'day_shifts'),
    totalColumn('Noct.', 'Nocturnos', 'night_shifts'),
    totalColumn('Mixt.', 'Mixtos', 'mixed_shifts'),
    totalColumn('Fer.', 'Feriados', 'holidays_worked'),
    totalColumn('Dom.', 'Domingos', 'sundays_worked'),
    totalColumn('Rev.', 'Por revisar', 'review_days'),
  ];

  return [...identityColumns, ...dayColumns, ...totalColumns];
}

const PrepayrollGrid = forwardRef(({ data, date }, ref) => {
  const gridRef = useRef(null);

  const rowData = useMemo(() => buildGridRows(data?.departments ?? []), [data]);
  const weekDates = useMemo(() => getWeekDates(data?.week_start ?? date), [data, date]);
  const columnDefs = useMemo(() => buildColumnDefs(weekDates), [weekDates]);

  const defaultColDef = useMemo(() => ({ sortable: false, filter: false, resizable: true }), []);

  useImperativeHandle(ref, () => ({
    exportCsv: () => {
      if (!gridRef.current?.api || !data) return;
      gridRef.current.api.exportDataAsCsv({
        columnSeparator: ';',
        fileName: buildCsvFileName(data.week_start, data.week_end),
        processHeaderCallback: (params) => params.column.getColDef().headerTooltip ?? params.column.getColDef().headerName,
        // La fila cabecera queda como línea de departamento (nombre en la primera columna)
      });
    },
  }), [data]);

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

PrepayrollGrid.displayName = 'PrepayrollGrid';

export default PrepayrollGrid;
