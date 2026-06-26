import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "../common/Button";

interface PaginationProps {
  page: number; // 0-indexed
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function Pagination({ page, totalPages, onPageChange }: PaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-center gap-3 mt-8">
      <Button
        variant="secondary"
        size="sm"
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 0}
        leftIcon={<ChevronLeft size={16} />}
      >
        Previous
      </Button>
      <span className="text-sm text-text-secondary px-2">
        Page {page + 1} of {totalPages}
      </span>
      <Button
        variant="secondary"
        size="sm"
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages - 1}
        rightIcon={<ChevronRight size={16} />}
      >
        Next
      </Button>
    </div>
  );
}
