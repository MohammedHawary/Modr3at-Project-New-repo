import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface TablePaginationProps {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  pageSizeOptions?: number[];
}

const TablePagination = ({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 25, 50, 100],
}: TablePaginationProps) => {
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const safePage = Math.min(currentPage, totalPages);
  const from = ((safePage - 1) * pageSize) + 1;
  const to = Math.min(safePage * pageSize, totalItems);

  const pageNumbers = (() => {
    const pages: number[] = [];
    const maxVisible = 7;
    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else if (safePage <= 4) {
      for (let i = 1; i <= maxVisible; i++) pages.push(i);
    } else if (safePage >= totalPages - 3) {
      for (let i = totalPages - maxVisible + 1; i <= totalPages; i++) pages.push(i);
    } else {
      for (let i = safePage - 3; i <= safePage + 3; i++) pages.push(i);
    }
    return pages;
  })();

  if (totalItems === 0) return null;

  return (
    <div className="flex items-center justify-between p-3 border-t border-border bg-muted/10">
      <div className="flex items-center gap-2">
        <span className="text-xs text-muted-foreground">عرض</span>
        <select
          value={pageSize}
          onChange={(e) => {
            onPageSizeChange(+e.target.value);
            onPageChange(1);
          }}
          className="h-8 rounded-lg border border-input bg-background px-2 text-sm"
        >
          {pageSizeOptions.map((n) => (
            <option key={n} value={n}>{n}</option>
          ))}
        </select>
        <span className="text-xs text-muted-foreground">
          {from}–{to} من {totalItems}
        </span>
      </div>
      <div className="flex items-center gap-1">
        <Button size="sm" variant="outline" className="h-8 w-8 p-0" disabled={safePage <= 1} onClick={() => onPageChange(safePage - 1)}>
          <ChevronRight className="w-4 h-4" />
        </Button>
        {pageNumbers.map((pageNum) => (
          <Button
            key={pageNum}
            size="sm"
            variant={safePage === pageNum ? "default" : "outline"}
            className="h-8 w-8 p-0 text-xs"
            onClick={() => onPageChange(pageNum)}
          >
            {pageNum}
          </Button>
        ))}
        <Button size="sm" variant="outline" className="h-8 w-8 p-0" disabled={safePage >= totalPages} onClick={() => onPageChange(safePage + 1)}>
          <ChevronLeft className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
};

export default TablePagination;
