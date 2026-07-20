export const initialState = {
  rows: [],
  rowsById: {},
  editingRowId: null,
  drafts: {}, // rowId -> { field: value }
  history: {}, // rowId -> [previous saved snapshots], most recent last
  dirtyRowIds: {}, // rowId -> true (rows that have at least one saved edit)
  sort: [], // [{ key, direction }]
  filters: {}, // key -> string
  page: 0,
  pageSize: 50,
  mode: 'virtual', // 'virtual' | 'pagination'
  isLoading: true,
  loadError: null,
  retryCount: 0,
  rowSync: {}, // rowId -> 'saving' while a PUT is in flight
  syncError: null, // last background save/undo failure message
};

export function tableReducer(state, action) {
  switch (action.type) {
    case 'FETCH_START':
      return { ...state, isLoading: true, loadError: null };

    case 'FETCH_SUCCESS': {
      const rowsById = {};
      action.rows.forEach((r) => {
        rowsById[r.id] = r;
      });
      return {
        ...state,
        rows: action.rows,
        rowsById,
        isLoading: false,
        loadError: null,
      };
    }

    case 'FETCH_ERROR':
      return { ...state, isLoading: false, loadError: action.error };

    case 'RETRY_FETCH':
      return { ...state, retryCount: state.retryCount + 1 };

    case 'START_EDIT': {
      const row = state.rowsById[action.rowId];
      if (!row) return state;
      return {
        ...state,
        editingRowId: action.rowId,
        drafts: { ...state.drafts, [action.rowId]: { ...row } },
      };
    }

    case 'UPDATE_DRAFT': {
      const { rowId, field, value } = action;
      const draft = state.drafts[rowId];
      if (!draft) return state;
      return {
        ...state,
        drafts: {
          ...state.drafts,
          [rowId]: { ...draft, [field]: value },
        },
      };
    }

    case 'CANCEL_EDIT': {
      const drafts = { ...state.drafts };
      delete drafts[action.rowId];
      return {
        ...state,
        drafts,
        editingRowId:
          state.editingRowId === action.rowId ? null : state.editingRowId,
      };
    }

    case 'SAVE_ROW': {
      const { rowId } = action;
      const draft = state.drafts[rowId];
      if (!draft) return state;
      const previous = state.rowsById[rowId];

      const rowsById = { ...state.rowsById, [rowId]: draft };
      const rows = state.rows.map((r) => (r.id === rowId ? draft : r));
      const drafts = { ...state.drafts };
      delete drafts[rowId];

      const prevHistory = state.history[rowId] || [];

      return {
        ...state,
        rows,
        rowsById,
        drafts,
        editingRowId:
          state.editingRowId === rowId ? null : state.editingRowId,
        history: {
          ...state.history,
          [rowId]: [...prevHistory, previous],
        },
        dirtyRowIds: { ...state.dirtyRowIds, [rowId]: true },
      };
    }

    case 'UNDO_ROW': {
      const { rowId } = action;
      const stack = state.history[rowId];
      if (!stack || stack.length === 0) return state;

      const restored = stack[stack.length - 1];
      const newStack = stack.slice(0, -1);

      const rowsById = { ...state.rowsById, [rowId]: restored };
      const rows = state.rows.map((r) => (r.id === rowId ? restored : r));

      const history = { ...state.history };
      if (newStack.length === 0) {
        delete history[rowId];
      } else {
        history[rowId] = newStack;
      }

      const dirtyRowIds = { ...state.dirtyRowIds };
      if (newStack.length === 0) delete dirtyRowIds[rowId];

      return { ...state, rows, rowsById, history, dirtyRowIds };
    }

    case 'TOGGLE_SORT': {
      const { key, additive } = action;
      const existing = state.sort.find((s) => s.key === key);
      let nextSort;

      const cycle = (dir) =>
        dir === 'asc' ? 'desc' : dir === 'desc' ? null : 'asc';

      if (!additive) {
        if (!existing) {
          nextSort = [{ key, direction: 'asc' }];
        } else {
          const dir = cycle(existing.direction);
          nextSort = dir ? [{ key, direction: dir }] : [];
        }
      } else {
        if (!existing) {
          nextSort = [...state.sort, { key, direction: 'asc' }];
        } else {
          const dir = cycle(existing.direction);
          nextSort = dir
            ? state.sort.map((s) => (s.key === key ? { ...s, direction: dir } : s))
            : state.sort.filter((s) => s.key !== key);
        }
      }
      return { ...state, sort: nextSort, page: 0 };
    }

    case 'SET_FILTER': {
      return {
        ...state,
        filters: { ...state.filters, [action.key]: action.value },
        page: 0,
      };
    }

    case 'CLEAR_FILTERS': {
      return { ...state, filters: {}, page: 0 };
    }

    case 'SET_PAGE':
      return { ...state, page: action.page };

    case 'SET_PAGE_SIZE':
      return { ...state, pageSize: action.pageSize, page: 0 };

    case 'SET_MODE':
      return { ...state, mode: action.mode, page: 0 };

    case 'SET_ROW_SYNC': {
      const rowSync = { ...state.rowSync };
      if (action.status) {
        rowSync[action.rowId] = action.status;
      } else {
        delete rowSync[action.rowId];
      }
      return { ...state, rowSync };
    }

    // Rolls a row back to a known-good value after a failed save/undo API
    // call, and restores whatever history stack it should have at that point
    // (SAVE_ROW/UNDO_ROW already mutated history optimistically before the
    // request was sent).
    case 'REVERT_ROW': {
      const { rowId, row, historyStack, message } = action;
      const rowsById = { ...state.rowsById, [rowId]: row };
      const rows = state.rows.map((r) => (r.id === rowId ? row : r));

      const history = { ...state.history };
      if (historyStack !== undefined) {
        if (historyStack.length === 0) {
          delete history[rowId];
        } else {
          history[rowId] = historyStack;
        }
      }

      const dirtyRowIds = { ...state.dirtyRowIds };
      if (!history[rowId]) delete dirtyRowIds[rowId];

      const rowSync = { ...state.rowSync };
      delete rowSync[rowId];

      return {
        ...state,
        rows,
        rowsById,
        history,
        dirtyRowIds,
        rowSync,
        syncError: message ?? state.syncError,
      };
    }

    case 'CLEAR_SYNC_ERROR':
      return { ...state, syncError: null };

    default:
      return state;
  }
}
