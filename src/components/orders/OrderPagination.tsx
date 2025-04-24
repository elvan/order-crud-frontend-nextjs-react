import React from 'react';
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';

interface OrderPaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  siblingCount?: number; // Number of page buttons to show before/after current page
}

export function OrderPagination({
  currentPage,
  totalPages,
  onPageChange,
  siblingCount = 1,
}: OrderPaginationProps) {
  // Generate pagination items with ellipsis for large page counts
  const generatePaginationItems = () => {
    const items = [];
    
    // Add first page
    if (currentPage > siblingCount + 2) {
      items.push(1);
      
      // Add ellipsis if there's a gap
      if (currentPage > siblingCount + 3) {
        items.push('ellipsis-start');
      }
    }
    
    // Add pages around current page
    const startPage = Math.max(1, currentPage - siblingCount);
    const endPage = Math.min(totalPages, currentPage + siblingCount);
    
    for (let page = startPage; page <= endPage; page++) {
      items.push(page);
    }
    
    // Add ellipsis if needed
    if (currentPage < totalPages - siblingCount - 1) {
      if (currentPage < totalPages - siblingCount - 2) {
        items.push('ellipsis-end');
      }
      
      // Add last page
      items.push(totalPages);
    }
    
    return items;
  };
  
  if (totalPages <= 1) return null;
  
  return (
    <Pagination className="my-4">
      <PaginationContent>
        {/* Previous button - disable if on first page */}
        <PaginationItem>
          <PaginationPrevious
            onClick={() => currentPage > 1 && onPageChange(currentPage - 1)}
            className={currentPage === 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
            aria-disabled={currentPage === 1}
          />
        </PaginationItem>
        
        {/* Page numbers */}
        {generatePaginationItems().map((item, index) => {
          if (item === 'ellipsis-start' || item === 'ellipsis-end') {
            return (
              <PaginationItem key={`ellipsis-${item}`}>
                <PaginationEllipsis />
              </PaginationItem>
            );
          }
          
          const page = item as number;
          return (
            <PaginationItem key={page}>
              <PaginationLink
                onClick={() => onPageChange(page)}
                isActive={page === currentPage}
                className="cursor-pointer"
              >
                {page}
              </PaginationLink>
            </PaginationItem>
          );
        })}
        
        {/* Next button - disable if on last page */}
        <PaginationItem>
          <PaginationNext
            onClick={() => currentPage < totalPages && onPageChange(currentPage + 1)}
            className={currentPage === totalPages ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
            aria-disabled={currentPage === totalPages}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
