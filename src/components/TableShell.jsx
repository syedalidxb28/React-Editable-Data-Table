import React from 'react';
import Toolbar from './Toolbar.jsx';
import DataTable from './DataTable.jsx';
import { useTableDispatch, useTableState } from '../context/TableContext.jsx';

function TableShell() {
  const { isLoading, loadError, syncError } = useTableState();
  const dispatch = useTableDispatch();

  if (isLoading) {
    return (
      <div className="status-panel" role="status">
        Loading rows from the server…
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="status-panel status-panel--error" role="alert">
        <p>Couldn't load data: {loadError}</p>
        <button
          className="btn btn--sm btn--primary"
          onClick={() => dispatch({ type: 'RETRY_FETCH' })}
        >
          Retry
        </button>
        <p className="status-panel-hint">
          Make sure the API server is running (<code>cd server &amp;&amp; npm run dev</code>).
        </p>
      </div>
    );
  }

  return (
    <>
      {syncError && (
        <div className="sync-error-banner" role="alert">
          <span>{syncError}</span>
          <button
            className="btn btn--sm"
            onClick={() => dispatch({ type: 'CLEAR_SYNC_ERROR' })}
          >
            Dismiss
          </button>
        </div>
      )}
      <Toolbar />
      <DataTable />
    </>
  );
}

export default TableShell;
