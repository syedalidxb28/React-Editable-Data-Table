import React from 'react';
import { COLUMNS } from '../utils/columns.js';
import { useTableDispatch, useTableState } from '../context/TableContext.jsx';
import { exportToCSV } from '../utils/csvExport.js';

const FILTERABLE_COLUMNS = COLUMNS.filter((c) => c.key !== 'id');

function Toolbar() {
  const { filters, filteredSortedRows, mode, dirtyRowIds } = useTableState();
  const dispatch = useTableDispatch();

  const activeFilterCount = Object.values(filters).filter(
    (v) => v !== undefined && v !== null && String(v).trim() !== ''
  ).length;

  const dirtyCount = Object.keys(dirtyRowIds).length;

  return (
    <div className="toolbar">
      <div className="toolbar-filters">
        {FILTERABLE_COLUMNS.map((col) => (
          <input
            key={col.key}
            className="filter-input"
            placeholder={
              col.type === 'numeric' ? `${col.label}` : `Filter ${col.label}`
            }
            value={filters[col.key] ?? ''}
            onChange={(e) =>
              dispatch({ type: 'SET_FILTER', key: col.key, value: e.target.value })
            }
            aria-label={`Filter by ${col.label}`}
          />
        ))}
        <button
          className="btn btn--sm"
          onClick={() => dispatch({ type: 'CLEAR_FILTERS' })}
          disabled={activeFilterCount === 0}
        >
          Clear filters{activeFilterCount ? ` (${activeFilterCount})` : ''}
        </button>
      </div>

      <div className="toolbar-actions">
        {dirtyCount > 0 && (
          <span className="dirty-badge">{dirtyCount} row{dirtyCount === 1 ? '' : 's'} edited</span>
        )}

        <div className="mode-toggle" role="radiogroup" aria-label="Rendering mode">
          <button
            className={`btn btn--sm${mode === 'virtual' ? ' btn--active' : ''}`}
            onClick={() => dispatch({ type: 'SET_MODE', mode: 'virtual' })}
            aria-pressed={mode === 'virtual'}
          >
            Virtual scroll
          </button>
          <button
            className={`btn btn--sm${mode === 'pagination' ? ' btn--active' : ''}`}
            onClick={() => dispatch({ type: 'SET_MODE', mode: 'pagination' })}
            aria-pressed={mode === 'pagination'}
          >
            Pagination
          </button>
        </div>

        <button
          className="btn btn--sm btn--primary"
          onClick={() => exportToCSV(filteredSortedRows, COLUMNS, 'table-export.csv')}
        >
          Export CSV ({filteredSortedRows.length})
        </button>
      </div>
    </div>
  );
}

export default Toolbar;
