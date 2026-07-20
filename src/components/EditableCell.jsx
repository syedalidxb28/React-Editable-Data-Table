import React from 'react';

function EditableCell({ column, value, draftValue, isEditing, onChange }) {
  const displayValue = isEditing ? draftValue : value;

  if (!isEditing || column.type === 'readonly') {
    return (
      <div
        className={`cell cell--readonly${column.align === 'right' ? ' cell--right' : ''}${column.type === 'numeric' ? ' cell--numeric' : ''}`}
        title={String(value ?? '')}
      >
        {column.type === 'numeric' ? formatNumber(value) : String(value ?? '')}
      </div>
    );
  }

  if (column.type === 'numeric') {
    return (
      <input
        className="cell-input cell-input--numeric"
        type="number"
        value={displayValue ?? ''}
        aria-label={column.label}
        onChange={(e) => onChange(column.key, e.target.value === '' ? '' : Number(e.target.value))}
      />
    );
  }

  return (
    <input
      className="cell-input"
      type="text"
      value={displayValue ?? ''}
      aria-label={column.label}
      onChange={(e) => onChange(column.key, e.target.value)}
    />
  );
}

function formatNumber(n) {
  if (n === '' || n === null || n === undefined) return '';
  return Number(n).toLocaleString();
}

export default React.memo(EditableCell);
