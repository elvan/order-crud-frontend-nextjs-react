'use client';

// Configure the page to use dynamic rendering instead of static generation
// Import these from page.config.ts instead of defining here, to ensure Next.js sees them
// during the build process for proper configuration

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';

import { OrderService } from '@/services/orderService';
import { Order, OrdersResponse, OrderSearchParams } from '@/types/order';
import { SortDirection, SortField } from '@/components/orders/OrderTable';
import { OrderSearchFilter } from '@/components/orders/OrderSearchFilter';
import { OrdersHeader } from '@/components/orders/OrdersHeader';
import { OrderFilterStatus } from '@/components/orders/OrderFilterStatus';
import { OrderLoadingState } from '@/components/orders/OrderLoadingState';
import { OrderErrorState } from '@/components/orders/OrderErrorState';
import { OrdersTableContainer } from '@/components/orders/OrdersTableContainer';
import { DeleteOrderDialog } from '@/components/orders/DeleteOrderDialog';

// Import UI components
import { Card, CardContent } from '@/components/ui/card';

export default function OrdersPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Initialize state from URL query parameters - wrapped in useCallback to prevent dependency changes
  const initStateFromUrl = useCallback(() => {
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
  }, [searchParams]);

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

    // Only update URL if different from current state
    const newUrl = params.toString() ? `?${params.toString()}` : '';
    const currentUrl = window.location.pathname + (window.location.search || '');
    const targetUrl = `/orders${newUrl}`;
    
    if (currentUrl !== targetUrl) {
      router.push(targetUrl, { scroll: false });
    }
  }, [page, currentSearchParams, sortField, sortDirection, router]);

  // Fetch orders based on current page, search/filter parameters, and sorting
  const fetchOrders = useCallback(async () => {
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
  }, [page, sortField, sortDirection, currentSearchParams]);

  // Listen for URL parameter changes (only when caused by browser navigation)
  // This effect handles browser back/forward navigation
  useEffect(() => {
    const urlState = initStateFromUrl();

    // Only update state if URL params don't match current state
    const shouldUpdateState = (
      // Compare URL params with current state
      (urlState.searchParams?.order_no !== currentSearchParams?.order_no) ||
      (urlState.searchParams?.start_date !== currentSearchParams?.start_date) ||
      (urlState.searchParams?.end_date !== currentSearchParams?.end_date) ||
      (urlState.page !== page) ||
      (urlState.sortField !== sortField) ||
      (urlState.sortDirection !== sortDirection)
    );

    if (shouldUpdateState) {
      // Update state to match URL (this will trigger a data fetch through useEffect below)
      setPage(urlState.page);
      setCurrentSearchParams(urlState.searchParams);
      setSortField(urlState.sortField);
      setSortDirection(urlState.sortDirection);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]); // Only depend on searchParams intentionally to prevent loops

  // Flag to track if this is the first load
  const isFirstLoad = useRef(true);
  
  // Single effect to manage both data fetching and URL updates
  useEffect(() => {
    // Always fetch orders when dependencies change
    fetchOrders();
    
    // Only update URL after initial load
    if (!isFirstLoad.current) {
      // Update URL with current state
      updateUrl();
    } else {
      // Mark first load as complete
      isFirstLoad.current = false;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, currentSearchParams, sortField, sortDirection]);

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
    // Log sorting action for debugging
    console.log(`Sorting by ${field} in ${direction} order`);
    
    // Update state - this will trigger the effect that handles both data fetching and URL updates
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
    <div className="container py-8 space-y-8">
      {/* Page Header with Title and Action Buttons */}
      <OrdersHeader
        onExport={handleExport}
        exportLoading={exportLoading}
      />

      <Card>
        <CardContent className="pt-6">
          {/* Search and Filter Controls */}
          <div className="mb-6">
            <OrderSearchFilter
              onSearch={handleSearch}
              onFilter={handleFilter}
              initialValues={{
                start_date: currentSearchParams?.start_date,
                end_date: currentSearchParams?.end_date
              }}
            />

            {/* Display active filters/search status */}
            <OrderFilterStatus
              searchParams={currentSearchParams}
              onReset={handleReset}
            />
          </div>

          {/* Content based on state: Error, Loading, or Data */}
          {error ? (
            <OrderErrorState message={error} />
          ) : loading ? (
            <OrderLoadingState />
          ) : (
            <OrdersTableContainer
              orders={orders}
              totalOrders={totalOrders}
              currentPage={page}
              totalPages={totalPages}
              onPageChange={handlePageChange}
              onDelete={(id) => setOrderToDelete(id)}
              onSort={handleSort}
              sortField={sortField}
              sortDirection={sortDirection}
            />
          )}
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <DeleteOrderDialog
        isOpen={!!orderToDelete}
        onOpenChange={(open) => !open && setOrderToDelete(null)}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
