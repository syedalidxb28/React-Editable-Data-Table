import React from 'react';
import { TableProvider } from './context/TableContext.jsx';
import TableShell from './components/TableShell.jsx';

const ROW_COUNT = 10000;

function App() {
  return (
    <TableProvider>
      <div className="app">
        <header className="app-header">
          <div>
            <h1>Employee Records</h1>
          </div>
        </header>
        <TableShell />
      </div>
    </TableProvider>
  );
}

export default App;
