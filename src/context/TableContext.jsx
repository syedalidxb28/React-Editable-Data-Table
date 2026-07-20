import React, {
  createContext,
  useContext,
  useReducer,
  useMemo,
  useEffect,
} from 'react';
import { tableReducer, initialState } from './tableReducer.js';
import { EDITABLE_KEYS } from '../utils/columns.js';
import { fetchRows, updateRow } from '../api/rowsApi.js';

const TableStateContext = createContext(null);
const TableDispatchContext = createContext(null);

export function TableProvider({ children }) {
  const [state, dispatch] = useReducer(tableReducer, initialState);

  useEffect(() => {
    let cancelled = false;
    dispatch({ type: 'FETCH_START' });

    fetchRows()
      .then((rows) => {
        if (!cancelled) dispatch({ type: 'FETCH_SUCCESS', rows });
      })
      .catch((err) => {
        if (!cancelled) dispatch({ type: 'FETCH_ERROR', error: err.message });
      });

    return () => {
      cancelled = true;
    };
    
  }, [state.retryCount]);

  
  const hasUnsavedDrafts = Object.keys(state.drafts).length > 0;

  useEffect(() => {
    function handleBeforeUnload(e) {
      if (hasUnsavedDrafts) {
        e.preventDefault();
        e.returnValue = '';
      }
    }
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedDrafts]);

  const filteredSortedRows = useMemo(
    () => applyFiltersAndSort(state.rows, state.filters, state.sort),
    [state.rows, state.filters, state.sort]
  );

  const value = useMemo(
    () => ({ ...state, filteredSortedRows }),
    [state, filteredSortedRows]
  );

  return (
    <TableStateContext.Provider value={value}>
      <TableDispatchContext.Provider value={dispatch}>
        {children}
      </TableDispatchContext.Provider>
    </TableStateContext.Provider>
  );
}

export function useTableState() {
  const ctx = useContext(TableStateContext);
  if (!ctx) throw new Error('useTableState must be used within TableProvider');
  return ctx;
}

export function useTableDispatch() {
  const ctx = useContext(TableDispatchContext);
  if (!ctx) throw new Error('useTableDispatch must be used within TableProvider');
  return ctx;
}

export function useRowActions(rowId) {
  const dispatch = useTableDispatch();
  const { drafts, rowsById, history } = useTableState();

  return useMemo(
    () => ({
      startEdit: () => dispatch({ type: 'START_EDIT', rowId }),
      updateDraft: (field, value) =>
        dispatch({ type: 'UPDATE_DRAFT', rowId, field, value }),
      cancel: () => dispatch({ type: 'CANCEL_EDIT', rowId }),

      save: async () => {
        const draft = drafts[rowId];
        if (!draft) return;
        const previousRow = rowsById[rowId];
        const historyBeforeSave = history[rowId] || [];

        dispatch({ type: 'SAVE_ROW', rowId });
        dispatch({ type: 'SET_ROW_SYNC', rowId, status: 'saving' });

        try {
          await updateRow(rowId, draft);
          dispatch({ type: 'SET_ROW_SYNC', rowId, status: null });
        } catch (err) {
          dispatch({
            type: 'REVERT_ROW',
            rowId,
            row: previousRow,
            historyStack: historyBeforeSave,
            message: `Couldn't save ${previousRow?.name ?? 'row ' + rowId}: ${err.message}`,
          });
        }
      },

      undo: async () => {
        const stack = history[rowId];
        if (!stack || stack.length === 0) return;
        const rowBeforeUndo = rowsById[rowId];
        const restored = stack[stack.length - 1];

        dispatch({ type: 'UNDO_ROW', rowId });
        dispatch({ type: 'SET_ROW_SYNC', rowId, status: 'saving' });

        try {
          await updateRow(rowId, restored);
          dispatch({ type: 'SET_ROW_SYNC', rowId, status: null });
        } catch (err) {
          dispatch({
            type: 'REVERT_ROW',
            rowId,
            row: rowBeforeUndo,
            historyStack: stack,
            message: `Couldn't undo: ${err.message}`,
          });
        }
      },
    }),
    [dispatch, rowId, drafts, rowsById, history]
  );
}

function applyFiltersAndSort(rows, filters, sort) {
  let result = rows;

  const activeFilters = Object.entries(filters).filter(
    ([, v]) => v !== undefined && v !== null && String(v).trim() !== ''
  );

  if (activeFilters.length > 0) {
    result = result.filter((row) =>
      activeFilters.every(([key, value]) => {
        const cell = row[key];
        if (typeof cell === 'number') {
          const match = String(value).trim().match(/^([<>]=?|=)\s*(-?\d+(\.\d+)?)$/);
          if (match) {
            const [, op, numStr] = match;
            const num = parseFloat(numStr);
            switch (op) {
              case '>':
                return cell > num;
              case '>=':
                return cell >= num;
              case '<':
                return cell < num;
              case '<=':
                return cell <= num;
              default:
                return cell === num;
            }
          }
          return String(cell).includes(String(value).trim());
        }
        return String(cell ?? '')
          .toLowerCase()
          .includes(String(value).toLowerCase());
      })
    );
  }

  if (sort.length > 0) {
    result = [...result].sort((a, b) => {
      for (const { key, direction } of sort) {
        const av = a[key];
        const bv = b[key];
        let cmp;
        if (typeof av === 'number' && typeof bv === 'number') {
          cmp = av - bv;
        } else {
          cmp = String(av ?? '').localeCompare(String(bv ?? ''));
        }
        if (cmp !== 0) return direction === 'asc' ? cmp : -cmp;
      }
      return 0;
    });
  }

  return result;
}

export { EDITABLE_KEYS };
