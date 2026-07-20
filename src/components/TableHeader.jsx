import React from 'react';
import { COLUMNS } from '../utils/columns.js';

function sortIndicator(sort, key) {
  const idx = sort.findIndex((s) => s.key === key);
  if (idx === -1) return '';
  const entry = sort[idx];
  const arrow = entry.direction === 'asc' ? '↑' : '↓';
  const order = sort.length > 1 ? idx + 1 : '';
  return ` ${arrow}${order}`;
}

function TableHeader({ sort, onToggleSort }) {
  return (
    <div className="row row--header" role="row">
      {COLUMNS.map((col) => (
        <div
          key={col.key}
          className="row-cell header-cell"
          style={{ width: col.width, flex: `0 0 ${col.width}px` }}
          role="columnheader"
        >
          <button
            className="header-sort-btn"
            onClick={(e) => onToggleSort(col.key, e.shiftKey)}
            title="Click to sort. Shift-click to sort by multiple columns."
          >
            {col.label}
            <span className="sort-indicator">{sortIndicator(sort, col.key)}</span>
          </button>
        </div>
      ))}
      <div className="row-cell header-cell" style={{ width: 190, flex: '0 0 190px' }}>
        Actions
      </div>
    </div>
  );
}

export default React.memo(TableHeader);
