import React from 'react';
import { Button } from '@/components/ui/button';
import { OrderSearchParams } from '@/types/order';
import { Badge } from '@/components/ui/badge';
import { X } from 'lucide-react';

interface OrderFilterStatusProps {
  searchParams: OrderSearchParams | null;
  onReset: () => void;
}

export function OrderFilterStatus({ searchParams, onReset }: OrderFilterStatusProps) {
  if (!searchParams) return null;
  
  const isSearching = !!searchParams.order_no;
  const isFiltering = !!searchParams.start_date && !!searchParams.end_date;
  
  if (!isSearching && !isFiltering) return null;
  
  return (
    <div className="flex items-center mt-4 p-3 rounded-md bg-muted/50">
      <div className="flex items-center flex-wrap gap-2">
        <span className="text-sm text-muted-foreground mr-2">
          Active filters:
        </span>
        
        {isSearching && (
          <Badge variant="secondary" className="flex items-center gap-1">
            <span>Order #: {searchParams.order_no}</span>
          </Badge>
        )}
        
        {isFiltering && (
          <Badge variant="secondary" className="flex items-center gap-1">
            <span>Date range: {searchParams.start_date} to {searchParams.end_date}</span>
          </Badge>
        )}
        
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={onReset} 
          className="ml-auto h-8 text-muted-foreground hover:text-foreground"
        >
          <X className="mr-1 h-3.5 w-3.5" />
          Clear filters
        </Button>
      </div>
    </div>
  );
}
