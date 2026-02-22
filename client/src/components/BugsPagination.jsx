import "./BugsPagination.css";

const BugsPagination = ({ page, totalPages, onPrev, onNext }) => {
  return (
    <div className="pagination">
      <button className="btn" onClick={onPrev} disabled={page === 1}>
        Prev
      </button>

      <span className="paginationInfo">
        Page {page} of {totalPages}
      </span>

      <button
        className="btn"
        onClick={onNext}
        disabled={page === totalPages}
      >
        Next
      </button>
    </div>
  );
};

export default BugsPagination;
