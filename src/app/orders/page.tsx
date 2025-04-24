'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Plus, Download } from 'lucide-react';
import { toast } from 'sonner';

import { OrderService } from '@/services/orderService';
import { Order, OrdersResponse, OrderSearchParams } from '@/types/order';
import { OrderTable, SortDirection, SortField } from '@/components/orders/OrderTable';
import { OrderSearchFilter } from '@/components/orders/OrderSearchFilter';
import { OrderPagination } from '@/components/orders/OrderPagination';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function OrdersPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Initialize state from URL query parameters
  const initStateFromUrl = () => {
    const page = parseInt(searchParams.get('page') || '1');
    const orderNo = searchParams.get('order_no');
    const startDate = searchParams.get('start_date');
    const endDate = searchParams.get('end_date');
    const sortField = searchParams.get('sort') as SortField | null;
    const sortDir = searchParams.get('dir') as SortDirection | null;
    
    let searchParamsObj: OrderSearchParams | null = null;
    
    if (orderNo) {
      searchParamsObj = { order_no: orderNo };
    } else if (startDate && endDate) {
      searchParamsObj = { start_date: startDate, end_date: endDate };
    }
    
    return {
      page,
      searchParams: searchParamsObj,
      sortField: sortField || undefined,
      sortDirection: sortDir || undefined
    };
  };
  
  const initialState = initStateFromUrl();

  // State
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [exportLoading, setExportLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(initialState.page);
  const [totalPages, setTotalPages] = useState(1);
  const [totalOrders, setTotalOrders] = useState(0);
  const [currentSearchParams, setCurrentSearchParams] = useState<OrderSearchParams | null>(initialState.searchParams);
  const [orderToDelete, setOrderToDelete] = useState<string | null>(null);
  const [sortField, setSortField] = useState<SortField | undefined>(initialState.sortField);
  const [sortDirection, setSortDirection] = useState<SortDirection | undefined>(initialState.sortDirection);

  // Update URL based on current filters, sort, and pagination
  const updateUrl = useCallback(() => {
    const params = new URLSearchParams();
    
    // Add page if not page 1
    if (page > 1) {
      params.set('page', page.toString());
    }
    
    // Add search or filter params
    if (currentSearchParams?.order_no) {
      params.set('order_no', currentSearchParams.order_no);
    } else if (currentSearchParams?.start_date && currentSearchParams?.end_date) {
      params.set('start_date', currentSearchParams.start_date);
      params.set('end_date', currentSearchParams.end_date);
    }
    
    // Add sort params
    if (sortField) {
      params.set('sort', sortField);
      if (sortDirection) {
        params.set('dir', sortDirection);
      }
    }
    
    // Update URL without refreshing the page
    const url = params.toString() ? `?${params.toString()}` : '';
    router.push(`/orders${url}`, { scroll: false });
  }, [page, currentSearchParams, sortField, sortDirection, router]);
  
  // Fetch orders based on current page, search/filter parameters, and sorting
  const fetchOrders = async () => {
    setLoading(true);
    setError(null);
    
    try {
      let response: OrdersResponse;
      const queryParams = { 
        page,
        sort_field: sortField,
        sort_direction: sortDirection
      };
      
      if (currentSearchParams?.order_no) {
        // Search by order number
        response = await OrderService.searchOrders({
          ...currentSearchParams,
          ...queryParams
        });
      } else if (currentSearchParams?.start_date && currentSearchParams?.end_date) {
        // Filter by date range
        response = await OrderService.filterOrdersByDate({
          ...currentSearchParams,
          ...queryParams
        });
      } else {
        // Regular pagination with sorting
        response = await OrderService.fetchOrders(queryParams);
      }
      
      setOrders(response.orders);
      setTotalPages(response.pages);
      setTotalOrders(response.total);
    } catch (err) {
      setError('Failed to fetch orders');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Initial data fetch and when dependencies change
  useEffect(() => {
    fetchOrders();
    updateUrl();
  }, [page, currentSearchParams, sortField, sortDirection, updateUrl]);

  // Handle search by order number
  const handleSearch = (params: OrderSearchParams) => {
    setCurrentSearchParams(params);
    setPage(1);
    // Reset sorting when searching
    setSortField(undefined);
    setSortDirection(undefined);
  };

  // Handle filter by date range
  const handleFilter = (params: OrderSearchParams) => {
    setCurrentSearchParams(params);
    setPage(1);
    // Reset sorting when filtering
    setSortField(undefined);
    setSortDirection(undefined);
  };

  // Reset search/filter and show all orders
  const handleReset = () => {
    setCurrentSearchParams(null);
    setPage(1);
    setSortField(undefined);
    setSortDirection(undefined);
  };

  // Handle sorting when a column header is clicked
  const handleSort = (field: SortField, direction: SortDirection) => {
    setSortField(field);
    setSortDirection(direction);
  };

  // Navigate to a specific page
  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };

  // Handle delete order confirmation
  const handleDeleteConfirm = async () => {
    if (!orderToDelete) return;
    
    try {
      await OrderService.deleteOrder(orderToDelete);
      toast.success('Order deleted successfully');
      fetchOrders(); // Refresh the list
    } catch (error) {
      toast.error('Failed to delete order');
      console.error(error);
    } finally {
      setOrderToDelete(null);
    }
  };

  // Handle export to Excel with current filter, search, and sorting parameters
  const handleExport = async () => {
    setExportLoading(true);
    
    try {
      // Prepare export parameters based on current view state
      const exportParams: {
        order_no?: string;
        start_date?: string;
        end_date?: string;
        sort?: string;
        dir?: string;
      } = {};

      // Add search parameter if searching
      if (currentSearchParams?.order_no) {
        exportParams.order_no = currentSearchParams.order_no;
      }

      // Add date filter parameters if filtering by date
      if (currentSearchParams?.start_date && currentSearchParams?.end_date) {
        exportParams.start_date = currentSearchParams.start_date;
        exportParams.end_date = currentSearchParams.end_date;
      }

      // Add sorting parameters if sorting is applied
      if (sortField && sortDirection) {
        exportParams.sort = sortField;
        exportParams.dir = sortDirection;
      }
      
      const blob = await OrderService.exportOrdersToExcel(exportParams);
      
      // Create a filename that includes filter info when applicable
      let filename = 'orders_export';
      if (currentSearchParams?.order_no) {
        filename += `_search_${currentSearchParams.order_no}`;
      } else if (currentSearchParams?.start_date && currentSearchParams?.end_date) {
        const start = currentSearchParams.start_date.replace(/-/g, '');
        const end = currentSearchParams.end_date.replace(/-/g, '');
        filename += `_${start}_to_${end}`;
      }
      filename += `_${new Date().toISOString().split('T')[0]}.xlsx`;
      
      // Create a download link and trigger it
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      toast.success('Orders exported successfully');
    } catch (error) {
      toast.error('Failed to export orders');
      console.error(error);
    } finally {
      setExportLoading(false);
    }
  };

  return (
    <div className="container py-10">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Orders</h1>
        <div className="flex space-x-2">
          <Button 
            variant="outline" 
            onClick={handleExport} 
            disabled={exportLoading}
          >
            <Download className="mr-2 h-4 w-4" />
            {exportLoading ? 'Exporting...' : 'Export Excel'}
          </Button>
          <Link href="/orders/new" passHref>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              New Order
            </Button>
          </Link>
        </div>
      </div>

      <div className="mb-6">
        <OrderSearchFilter 
          onSearch={handleSearch} 
          onFilter={handleFilter}
          initialValues={{
            start_date: currentSearchParams?.start_date,
            end_date: currentSearchParams?.end_date
          }}
        />
        
        {currentSearchParams && (
          <div className="mt-4 flex items-center">
            <span className="text-sm text-muted-foreground">
              {currentSearchParams.order_no 
                ? `Searching for: "${currentSearchParams.order_no}"` 
                : currentSearchParams.start_date && currentSearchParams.end_date
                ? `Filtering by date: ${currentSearchParams.start_date} to ${currentSearchParams.end_date}`
                : ''}
            </span>
            <Button 
              variant="link" 
              size="sm" 
              onClick={handleReset} 
              className="ml-2"
            >
              Clear
            </Button>
          </div>
        )}
      </div>

      {error ? (
        <div className="bg-destructive/10 text-destructive p-4 rounded-md mb-6">
          {error}
        </div>
      ) : loading ? (
        <div className="h-72 flex items-center justify-center">
          <div className="flex flex-col items-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            <p className="mt-4 text-muted-foreground">Loading orders...</p>
          </div>
        </div>
      ) : (
        <>
          <OrderTable 
            orders={orders} 
            onDelete={(id) => setOrderToDelete(id)}
            onSort={handleSort}
            sortField={sortField}
            sortDirection={sortDirection}
          />
          
          {totalPages > 1 && (
            <div className="mt-6 flex justify-center">
              <OrderPagination
                currentPage={page}
                totalPages={totalPages}
                onPageChange={handlePageChange}
                siblingCount={1}
              />
            </div>
          )}
          
          <div className="mt-4 text-sm text-muted-foreground text-center">
            Showing {orders.length} of {totalOrders} orders
          </div>
        </>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!orderToDelete} onOpenChange={(open) => !open && setOrderToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the order and all its products.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeleteConfirm}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
