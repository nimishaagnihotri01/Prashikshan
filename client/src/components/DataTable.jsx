import { useMemo, useState } from "react";
import { ArrowDownUp, ChevronLeft, ChevronRight } from "lucide-react";
import { Button, Card, SearchBar, SelectControl, cn } from "./ui.jsx";

const getValue = (row, column) => {
  if (column.sortValue) {
    return column.sortValue(row);
  }

  if (typeof column.accessor === "function") {
    return column.accessor(row);
  }

  return row[column.accessor];
};

function DataTable({
  rows,
  columns,
  search,
  setSearch,
  searchPlaceholder = "Search",
  filters = [],
  emptyState,
  pageSize = 8,
}) {
  const [sortKey, setSortKey] = useState(columns[0]?.key);
  const [sortDirection, setSortDirection] = useState("asc");
  const [page, setPage] = useState(1);

  const sortedRows = useMemo(() => {
    const selectedColumn = columns.find((column) => column.key === sortKey);
    if (!selectedColumn) {
      return rows;
    }

    return [...rows].sort((a, b) => {
      const left = String(getValue(a, selectedColumn) ?? "").toLowerCase();
      const right = String(getValue(b, selectedColumn) ?? "").toLowerCase();
      const comparison = left.localeCompare(right, undefined, { numeric: true });

      return sortDirection === "asc" ? comparison : -comparison;
    });
  }, [columns, rows, sortDirection, sortKey]);

  const totalPages = Math.max(1, Math.ceil(sortedRows.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const visibleRows = sortedRows.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleSort = (key) => {
    setPage(1);
    setSortKey((current) => {
      if (current === key) {
        setSortDirection((direction) => (direction === "asc" ? "desc" : "asc"));
        return current;
      }

      setSortDirection("asc");
      return key;
    });
  };

  return (
    <Card hover={false} className="overflow-hidden p-0">
      <div className="flex flex-col gap-3 border-b border-slate-300/15 bg-slate-100/35 p-4 lg:flex-row lg:items-center lg:justify-between">
        {setSearch && (
          <SearchBar
            value={search}
            onChange={(value) => {
              setPage(1);
              setSearch(value);
            }}
            placeholder={searchPlaceholder}
            className="lg:max-w-sm"
          />
        )}
        <div className="flex flex-col gap-3 sm:flex-row">
          {filters.map((filter) => (
            <SelectControl
              key={filter.label}
              label={filter.label}
              value={filter.value}
              onChange={(value) => {
                setPage(1);
                filter.onChange(value);
              }}
              options={filter.options}
            />
          ))}
        </div>
      </div>

      {visibleRows.length === 0 ? (
        <div className="p-5">{emptyState}</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="sticky top-0 z-10 bg-slate-100/90 text-slate-600 backdrop-blur-xl">
              <tr>
                {columns.map((column) => (
                  <th key={column.key} className={cn("px-5 py-4 font-semibold uppercase tracking-wide text-[11px]", column.className)}>
                    <button
                      type="button"
                      onClick={() => handleSort(column.key)}
                      className="inline-flex items-center gap-2 rounded-lg transition hover:text-highlight"
                    >
                      {column.header}
                      <ArrowDownUp className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-300/12">
              {visibleRows.map((row) => (
                <tr key={row._id} className="transition hover:bg-slate-100/45">
                  {columns.map((column) => (
                    <td key={column.key} className="px-5 py-4 align-top text-slate-600">
                      {column.render ? column.render(row) : getValue(row, column)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex flex-col gap-3 border-t border-slate-300/15 bg-slate-100/35 px-4 py-3 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
        <span>
          Showing {visibleRows.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}-
          {Math.min(currentPage * pageSize, sortedRows.length)} of {sortedRows.length}
        </span>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            icon={ChevronLeft}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
            disabled={currentPage === 1}
          >
            Prev
          </Button>
          <span className="rounded-xl border border-slate-300/18 bg-slate-100/70 px-3 py-2 font-semibold text-slate-700">
            {currentPage}/{totalPages}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            icon={ChevronRight}
            onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
            disabled={currentPage === totalPages}
          >
            Next
          </Button>
        </div>
      </div>
    </Card>
  );
}

export default DataTable;
