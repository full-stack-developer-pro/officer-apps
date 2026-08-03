import React from "react";

const Pagination = ({
  page = 1,
  limit = 10,
  totalRecords = 0,
  onPageChange,
  onLimitChange,
  rowsPerPageOptions = [5, 10, 15, 20, 25, 50, 100],
  showRowsPerPage = true,
}) => {
  if (!totalRecords || totalRecords <= 0) return null;

  const totalPages = Math.ceil(totalRecords / limit) || 1;
  const fromIndex = (page - 1) * limit + 1;
  const toIndex = Math.min(page * limit, totalRecords);

  const handlePrev = () => {
    if (page > 1 && onPageChange) {
      onPageChange(page - 1);
    }
  };

  const handleNext = () => {
    if (page < totalPages && onPageChange) {
      onPageChange(page + 1);
    }
  };

  const handleLimitChange = (e) => {
    const newLimit = parseInt(e.target.value, 10);
    if (onLimitChange) {
      onLimitChange(newLimit);
    }
  };

  return (
    <div className="d-flex flex-column flex-sm-row align-items-center justify-content-between gap-3 mt-3 px-2">
      <div className="d-flex flex-wrap align-items-center justify-content-center justify-content-sm-start gap-3">
        <span
          style={{
            fontSize: "14px",
            fontWeight: "500",
            color: "#555",
            whiteSpace: "nowrap",
          }}
        >
          Showing {fromIndex}–{toIndex} of {totalRecords} records
        </span>
        {showRowsPerPage && onLimitChange && (
          <div className="d-flex align-items-center gap-2">
            <span
              style={{
                fontSize: "14px",
                color: "#555",
                whiteSpace: "nowrap",
              }}
            >
              Rows per page:
            </span>
            <select
              className="form-select form-select-sm"
              value={limit}
              onChange={handleLimitChange}
              style={{
                width: "70px",
                height: "32px",
                fontSize: "13px",
                display: "inline-block",
              }}
            >
              {rowsPerPageOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="custom-pagination my-0 py-0" style={{ width: "auto" }}>
        <button
          className="pag-btn"
          disabled={page <= 1}
          onClick={handlePrev}
          aria-label="Previous Page"
          type="button"
        >
          <i className="fas fa-chevron-left"></i>
        </button>
        <span
          className="pag-text"
          style={{
            minWidth: "90px",
            fontSize: "14px",
            fontWeight: "500",
            whiteSpace: "nowrap",
          }}
        >
          Page {page} of {totalPages}
        </span>
        <button
          className="pag-btn"
          disabled={page >= totalPages}
          onClick={handleNext}
          aria-label="Next Page"
          type="button"
        >
          <i className="fas fa-chevron-right"></i>
        </button>
      </div>
    </div>
  );
};

export default Pagination;
