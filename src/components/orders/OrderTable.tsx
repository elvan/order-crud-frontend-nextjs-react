import React from 'react';
import { format } from 'date-fns';
import Link from 'next/link';
import { ArrowDown, ArrowUp, Edit, Trash2 } from 'lucide-react';

import { Order } from '@/types/order';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export type SortField = 'order_no' | 'customer_name' | 'order_date' | 'grand_total';
export type SortDirection = 'asc' | 'desc';

interface OrderTableProps {
  orders: Order[];
  onDelete: (orderId: string) => void;
  onSort?: (field: SortField, direction: SortDirection) => void;
  sortField?: SortField;
  sortDirection?: SortDirection;
}

export function OrderTable({
  orders,
  onDelete,
  onSort,
  sortField,
  sortDirection
}: OrderTableProps) {
  // Format currency for display
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  // Handle sorting when a column header is clicked
  const handleSort = (field: SortField) => {
    if (!onSort) return;
    
    // Debug sorting clicks
    console.log('OrderTable: handleSort called', field, sortField, sortDirection);

    // If already sorting by this field, toggle direction
    if (sortField === field) {
      const newDirection = sortDirection === 'asc' ? 'desc' : 'asc';
      console.log('OrderTable: toggling direction to', newDirection);
      onSort(field, newDirection);
    } else {
      // Default to ascending for new sort field
      console.log('OrderTable: new sort field, setting to asc');
      onSort(field, 'asc');
    }
  };

  // Sort indicator component
  const SortIndicator = ({ field }: { field: SortField }) => {
    if (sortField !== field) {
      return <div className="opacity-0 group-hover:opacity-50 h-3.5 w-3.5"><ArrowUp /></div>;
    }

    return sortDirection === 'asc'
      ? <ArrowUp className="h-3.5 w-3.5 text-primary" />
      : <ArrowDown className="h-3.5 w-3.5 text-primary" />;
  };

  return (
    <div>
      <Table className="border rounded-lg overflow-hidden">
        <TableHeader className="bg-muted/50">
          <TableRow className="hover:bg-muted/70">
            <TableHead
              className={cn(
                "whitespace-nowrap font-medium text-foreground/80",
                onSort && "cursor-pointer hover:text-primary transition-colors group"
              )}
              onClick={() => handleSort('order_no')}
            >
              <div className="flex items-center gap-1.5">
                Order Number
                <SortIndicator field="order_no" />
              </div>
            </TableHead>
            <TableHead
              className={cn(
                "font-medium text-foreground/80",
                onSort && "cursor-pointer hover:text-primary transition-colors group"
              )}
              onClick={() => handleSort('customer_name')}
            >
              <div className="flex items-center gap-1.5">
                Customer Name
                <SortIndicator field="customer_name" />
              </div>
            </TableHead>
            <TableHead
              className={cn(
                "font-medium text-foreground/80",
                onSort && "cursor-pointer hover:text-primary transition-colors group"
              )}
              onClick={() => handleSort('order_date')}
            >
              <div className="flex items-center gap-1.5">
                Order Date
                <SortIndicator field="order_date" />
              </div>
            </TableHead>
            <TableHead
              className={cn(
                "font-medium text-foreground/80 text-right",
                onSort && "cursor-pointer hover:text-primary transition-colors group"
              )}
              onClick={() => handleSort('grand_total')}
            >
              <div className="flex items-center justify-end gap-1.5">
                Grand Total
                <SortIndicator field="grand_total" />
              </div>
            </TableHead>
            <TableHead className="text-center font-medium text-foreground/80">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="text-center py-12 text-muted-foreground">
                <div className="flex flex-col items-center justify-center gap-2">
                  <p className="text-lg">No orders found</p>
                  <p className="text-sm">Try adjusting your search or filter criteria</p>
                </div>
              </TableCell>
            </TableRow>
          ) : (
            orders.map((order, index) => (
              <TableRow
                key={order.id}
                className={cn(
                  "transition-colors",
                  index % 2 === 0 ? "bg-white" : "bg-muted/20"
                )}
              >
                <TableCell>
                  <div className="font-medium">{order.order_no}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    ID: {order.id?.substring(0, 8)}...
                  </div>
                </TableCell>
                <TableCell>
                  <div>{order.customer_name}</div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <div className="size-8 rounded-full bg-primary/10 flex items-center justify-center">
                      <div className="text-xs font-medium">
                        {format(new Date(order.order_date), 'dd')}
                      </div>
                    </div>
                    <div>
                      <div className="font-medium">
                        {format(new Date(order.order_date), 'MMM yyyy')}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {format(new Date(order.order_date), 'EEEE')}
                      </div>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <div className="font-medium text-primary">
                    {formatCurrency(order.grand_total)}
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    {order.product_count ?? order.products.length} products
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex justify-center gap-2">
                    <Link href={`/orders/${order.id}`} passHref>
                      <Button size="sm" variant="outline" className="h-8 px-2">
                        <Edit className="h-3.5 w-3.5 mr-1" />
                        Edit
                      </Button>
                    </Link>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 px-2 text-destructive hover:bg-destructive/10 hover:text-destructive"
                      onClick={() => onDelete(order.id!)}
                    >
                      <Trash2 className="h-3.5 w-3.5 mr-1" />
                      Delete
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
