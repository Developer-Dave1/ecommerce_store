import { Link, useSearchParams } from "react-router";

type PaginationProps = {
  currentPage: number;
  totalPages: number;
};

export function Pagination({ currentPage, totalPages }: PaginationProps) {
  const [searchParams] = useSearchParams();

  function pageUrl(page: number) {
    const params = new URLSearchParams(searchParams);
    params.set("page", String(page));
    return `?${params.toString()}`;
  }

  if (totalPages <= 1) return null;

  return (
    <nav className="container pb-4" aria-label="Product catalog pages">
      <ul className="pagination justify-content-center align-items-center mb-0">
        <li className={`page-item${currentPage === 1 ? " disabled" : ""}`}>
          {currentPage === 1
            ? <span className="page-link">Previous</span>
            : <Link className="page-link" to={pageUrl(currentPage - 1)}>Previous</Link>}
        </li>
        <li className="page-item px-3" aria-current="page">
          Page {currentPage} of {totalPages}
        </li>
        <li className={`page-item${currentPage === totalPages ? " disabled" : ""}`}>
          {currentPage === totalPages
            ? <span className="page-link">Next</span>
            : <Link className="page-link" to={pageUrl(currentPage + 1)}>Next</Link>}
        </li>
      </ul>
    </nav>
  );
}
