import React from 'react';
import { Order } from '@/types/order';
import { OrderTable, SortDirection, SortField } from '@/components/orders/OrderTable';
import { OrderPagination } from '@/components/orders/OrderPagination';

interface OrdersTableContainerProps {
  orders: Order[];
  totalOrders: number;
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onDelete: (id: string) => void;
  onSort?: (field: SortField, direction: SortDirection) => void;
  sortField?: SortField;
  sortDirection?: SortDirection;
}

export function OrdersTableContainer({
  orders,
  totalOrders,
  currentPage,
  totalPages,
  onPageChange,
  onDelete,
  onSort,
  sortField,
  sortDirection
}: OrdersTableContainerProps) {
  return (
    <div className="space-y-6">
      {/* Card container */}
      <div className="bg-card rounded-lg border shadow-sm overflow-hidden">
        <OrderTable 
          orders={orders} 
          onDelete={onDelete}
          onSort={onSort}
          sortField={sortField}
          sortDirection={sortDirection}
        />
      </div>
      
      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center">
          <OrderPagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={onPageChange}
            siblingCount={1}
          />
        </div>
      )}
      
      {/* Order count */}
      <div className="text-sm text-muted-foreground text-center">
        Showing <span className="font-medium text-foreground">{orders.length}</span> of{' '}
        <span className="font-medium text-foreground">{totalOrders}</span> orders
      </div>
    </div>
  );
}
