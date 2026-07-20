import React from 'react';

function Pagination({ page, pageSize, total, onPageChange, onPageSizeChange }) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, totalPages - 1);
  const start = total === 0 ? 0 : currentPage * pageSize + 1;
  const end = Math.min(total, (currentPage + 1) * pageSize);

  return (
    <div className="pagination">
      <span className="pagination-info">
        {start}{'\u2013'}{end} of {total}
      </span>

      <div className="pagination-controls">
        <button
          className="btn btn--sm"
          onClick={() => onPageChange(0)}
          disabled={currentPage === 0}
        >
          « First
        </button>
        <button
          className="btn btn--sm"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 0}
        >
          ‹ Prev
        </button>
        <span className="pagination-page">
          Page {currentPage + 1} of {totalPages}
        </span>
        <button
          className="btn btn--sm"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages - 1}
        >
          Next ›
        </button>
        <button
          className="btn btn--sm"
          onClick={() => onPageChange(totalPages - 1)}
          disabled={currentPage >= totalPages - 1}
        >
          Last »
        </button>
      </div>

      <select
        className="page-size-select"
        value={pageSize}
        onChange={(e) => onPageSizeChange(Number(e.target.value))}
        aria-label="Rows per page"
      >
        {[25, 50, 100, 200].map((size) => (
          <option key={size} value={size}>
            {size} / page
          </option>
        ))}
      </select>
    </div>
  );
}

export default Pagination;
