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
    
    // If already sorting by this field, toggle direction
    if (sortField === field) {
      const newDirection = sortDirection === 'asc' ? 'desc' : 'asc';
      onSort(field, newDirection);
    } else {
      // Default to ascending for new sort field
      onSort(field, 'asc');
    }
  };
  
  // Sort indicator component
  const SortIndicator = ({ field }: { field: SortField }) => {
    if (sortField !== field) return null;
    
    return sortDirection === 'asc' 
      ? <ArrowUp className="ml-1 h-4 w-4 inline" />
      : <ArrowDown className="ml-1 h-4 w-4 inline" />;
  };

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead 
              className={cn(
                "whitespace-nowrap", 
                onSort && "cursor-pointer hover:text-primary transition-colors"
              )}
              onClick={() => onSort && handleSort('order_no')}
            >
              Order Number
              <SortIndicator field="order_no" />
            </TableHead>
            <TableHead 
              className={cn(
                onSort && "cursor-pointer hover:text-primary transition-colors"
              )}
              onClick={() => onSort && handleSort('customer_name')}
            >
              Customer Name
              <SortIndicator field="customer_name" />
            </TableHead>
            <TableHead 
              className={cn(
                onSort && "cursor-pointer hover:text-primary transition-colors"
              )}
              onClick={() => onSort && handleSort('order_date')}
            >
              Order Date
              <SortIndicator field="order_date" />
            </TableHead>
            <TableHead 
              className={cn(
                "text-right",
                onSort && "cursor-pointer hover:text-primary transition-colors"
              )}
              onClick={() => onSort && handleSort('grand_total')}
            >
              Grand Total
              <SortIndicator field="grand_total" />
            </TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="text-center h-24">
                No orders found.
              </TableCell>
            </TableRow>
          ) : (
            orders.map((order) => (
              <TableRow key={order.id}>
                <TableCell className="font-medium">{order.order_no}</TableCell>
                <TableCell>{order.customer_name}</TableCell>
                <TableCell>
                  {format(new Date(order.order_date), 'dd MMM yyyy')}
                </TableCell>
                <TableCell className="text-right">
                  {formatCurrency(order.grand_total)}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end space-x-2">
                    <Link href={`/orders/${order.id}`} passHref>
                      <Button size="icon" variant="outline">
                        <Edit className="h-4 w-4" />
                        <span className="sr-only">Edit</span>
                      </Button>
                    </Link>
                    <Button 
                      size="icon" 
                      variant="outline" 
                      className="text-destructive"
                      onClick={() => onDelete(order.id!)}
                    >
                      <Trash2 className="h-4 w-4" />
                      <span className="sr-only">Delete</span>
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
