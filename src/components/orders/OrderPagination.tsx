import React from 'react';
import { ChevronLeft, ChevronRight, MoreHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface OrderPaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  siblingCount?: number;
  showContent?: boolean;
}

const DOTS = '...';

const usePagination = ({ currentPage, totalPages, siblingCount = 1 }: OrderPaginationProps) => {
  const paginationRange = React.useMemo(() => {
    const totalPageNumbers = siblingCount + 5;

    if (totalPageNumbers >= totalPages) {
      return Array.from({ length: totalPages }, (_, index) => index + 1);
    }

    const leftSiblingIndex = Math.max(currentPage - siblingCount, 1);
    const rightSiblingIndex = Math.min(currentPage + siblingCount, totalPages);

    const shouldShowLeftDots = leftSiblingIndex > 2;
    const shouldShowRightDots = rightSiblingIndex < totalPages - 2;

    const firstPageIndex = 1;
    const lastPageIndex = totalPages;

    if (!shouldShowLeftDots && shouldShowRightDots) {
      return Array.from({ length: totalPageNumbers }, (_, index) => index + 1);
    }

    if (shouldShowLeftDots && !shouldShowRightDots) {
      return Array.from({ length: totalPageNumbers }, (_, index) => totalPages - index).reverse();
    }

    if (shouldShowLeftDots && shouldShowRightDots) {
      return [
        firstPageIndex,
        DOTS,
        ...Array.from({ length: totalPageNumbers - 2 }, (_, index) => leftSiblingIndex + index),
        DOTS,
        lastPageIndex,
      ];
    }

    return [];
  }, [totalPages, currentPage, siblingCount]);

  return paginationRange;
};

export function OrderPagination({
  currentPage,
  totalPages,
  onPageChange,
  siblingCount = 1,
  showContent = true,
}: OrderPaginationProps) {
  const paginationRange = usePagination({ currentPage, totalPages, siblingCount, onPageChange });

  const handlePageChange = (pageNumber: number) => {
    onPageChange(pageNumber);
  };

  if (totalPages <= 1) return null;

  return (
    <nav className="flex flex-col items-center space-y-2" aria-label="Pagination">
      {showContent && totalPages > 0 && (
        <div className="text-sm text-muted-foreground mb-1">
          Page <span className="font-medium">{currentPage}</span> of{" "}
          <span className="font-medium">{totalPages}</span>
        </div>
      )}

      <div className="flex items-center gap-1">
        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8 rounded-md bg-background"
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage === 1}
          aria-label="Previous page"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>

        <div className="flex items-center gap-1">
          {paginationRange.map((pageNumber, index) => {
            if (pageNumber === DOTS) {
              return (
                <span
                  key={`dots-${index}`}
                  className="flex h-8 w-8 items-center justify-center text-muted-foreground"
                  aria-hidden="true"
                >
                  <MoreHorizontal className="h-4 w-4" />
                </span>
              );
            }

            return (
              <Button
                key={pageNumber}
                className={cn(
                  "h-8 w-8 rounded-md",
                  pageNumber === currentPage
                    ? "bg-primary font-medium"
                    : "bg-background hover:bg-muted"
                )}
                variant={pageNumber === currentPage ? "default" : "outline"}
                onClick={() => handlePageChange(Number(pageNumber))}
                aria-label={`Page ${pageNumber}`}
                aria-current={pageNumber === currentPage ? "page" : undefined}
              >
                {pageNumber}
              </Button>
            );
          })}
        </div>

        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8 rounded-md bg-background"
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          aria-label="Next page"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </nav>
  );
}
