import React from 'react';
import EditableCell from './EditableCell.jsx';
import { COLUMNS } from '../utils/columns.js';
import { useRowActions } from '../context/TableContext.jsx';

function Row({ row, isEditing, draft, canUndo, isDirty, syncStatus, style }) {
  const { startEdit, updateDraft, save, cancel, undo } = useRowActions(row.id);
  const isSaving = syncStatus === 'saving';

  return (
    <div
      className={`row${isEditing ? ' row--editing' : ''}${isDirty ? ' row--dirty' : ''}`}
      style={style}
      role="row"
    >
      {COLUMNS.map((col) => (
        <div
          key={col.key}
          className="row-cell"
          style={{ width: col.width, flex: `0 0 ${col.width}px` }}
          role="cell"
        >
          <EditableCell
            column={col}
            value={row[col.key]}
            draftValue={draft ? draft[col.key] : undefined}
            isEditing={isEditing}
            onChange={updateDraft}
          />
        </div>
      ))}

      <div className="row-cell row-actions" style={{ width: 190, flex: '0 0 190px' }}>
        {isSaving ? (
          <span className="saving-label">Saving…</span>
        ) : isEditing ? (
          <>
            <button className="btn btn--sm btn--primary" onClick={save}>
              Save
            </button>
            <button className="btn btn--sm" onClick={cancel}>
              Cancel
            </button>
          </>
        ) : (
          <>
            <button className="btn btn--sm" onClick={startEdit}>
              Edit
            </button>
            <button
              className="btn btn--sm"
              onClick={undo}
              disabled={!canUndo}
              title={canUndo ? 'Revert to previous saved value' : 'No saved edits to undo'}
            >
              Undo
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default React.memo(Row);
