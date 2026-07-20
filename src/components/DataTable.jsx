import React, { useCallback, useMemo, useRef } from 'react';
import { FixedSizeList } from 'react-window';
import TableHeader from './TableHeader.jsx';
import Row from './Row.jsx';
import Pagination from './Pagination.jsx';
import { useTableDispatch, useTableState } from '../context/TableContext.jsx';
import { COLUMNS, ROW_HEIGHT } from '../utils/columns.js';

const TABLE_WIDTH = COLUMNS.reduce((sum, c) => sum + c.width, 0) + 190;

function DataTable() {
  const {
    filteredSortedRows,
    editingRowId,
    drafts,
    history,
    dirtyRowIds,
    rowSync,
    sort,
    mode,
    page,
    pageSize,
  } = useTableState();
  const dispatch = useTableDispatch();
  const listRef = useRef(null);

  const onToggleSort = useCallback(
    (key, shiftKey) => dispatch({ type: 'TOGGLE_SORT', key, additive: shiftKey }),
    [dispatch]
  );

  const rowsForPage = useMemo(() => {
    if (mode !== 'pagination') return filteredSortedRows;
    const start = page * pageSize;
    return filteredSortedRows.slice(start, start + pageSize);
  }, [filteredSortedRows, mode, page, pageSize]);

  const getRowProps = useCallback(
    (row) => ({
      row,
      isEditing: editingRowId === row.id,
      draft: drafts[row.id],
      canUndo: Boolean(history[row.id] && history[row.id].length > 0),
      isDirty: Boolean(dirtyRowIds[row.id]),
      syncStatus: rowSync[row.id],
    }),
    [editingRowId, drafts, history, dirtyRowIds, rowSync]
  );

  const VirtualRow = useCallback(
    ({ index, style }) => {
      const row = filteredSortedRows[index];
      if (!row) return null;
      return <Row {...getRowProps(row)} style={style} />;
    },
    [filteredSortedRows, getRowProps]
  );

  return (
    <div className="data-table" role="table" aria-label="Editable data table">
      <div className="data-table-scroll-x" style={{ minWidth: TABLE_WIDTH }}>
        <TableHeader sort={sort} onToggleSort={onToggleSort} />

        {filteredSortedRows.length === 0 ? (
          <div className="empty-state">No rows match the current filters.</div>
        ) : mode === 'virtual' ? (
          <FixedSizeList
            ref={listRef}
            height={560}
            width={TABLE_WIDTH}
            itemCount={filteredSortedRows.length}
            itemSize={ROW_HEIGHT}
            overscanCount={8}
          >
            {VirtualRow}
          </FixedSizeList>
        ) : (
          <div className="paginated-body">
            {rowsForPage.map((row) => (
              <Row key={row.id} {...getRowProps(row)} />
            ))}
          </div>
        )}
      </div>

      {mode === 'pagination' && (
        <Pagination
          page={page}
          pageSize={pageSize}
          total={filteredSortedRows.length}
          onPageChange={(p) => dispatch({ type: 'SET_PAGE', page: p })}
          onPageSizeChange={(size) => dispatch({ type: 'SET_PAGE_SIZE', pageSize: size })}
        />
      )}
    </div>
  );
}

export default DataTable;
