'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Plus, Download } from 'lucide-react';
import { toast } from 'sonner';

import { OrderService } from '@/services/orderService';
import { Order, OrdersResponse, OrderSearchParams } from '@/types/order';
import { OrderTable } from '@/components/orders/OrderTable';
import { OrderSearchFilter } from '@/components/orders/OrderSearchFilter';
import { Button } from '@/components/ui/button';
import { Pagination } from '@/components/ui/pagination';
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

  // State
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [exportLoading, setExportLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalOrders, setTotalOrders] = useState(0);
  const [currentSearchParams, setCurrentSearchParams] = useState<OrderSearchParams | null>(null);
  const [orderToDelete, setOrderToDelete] = useState<string | null>(null);

  // Fetch orders based on current page and search/filter parameters
  const fetchOrders = async () => {
    setLoading(true);
    setError(null);
    
    try {
      let response: OrdersResponse;
      
      if (currentSearchParams?.order_no) {
        // Search by order number
        response = await OrderService.searchOrders({
          ...currentSearchParams,
          page
        });
      } else if (currentSearchParams?.start_date && currentSearchParams?.end_date) {
        // Filter by date range
        response = await OrderService.filterOrdersByDate({
          ...currentSearchParams,
          page
        });
      } else {
        // Regular pagination
        response = await OrderService.fetchOrders(page);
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
  }, [page, currentSearchParams]);

  // Handle search by order number
  const handleSearch = (params: OrderSearchParams) => {
    setCurrentSearchParams(params);
    setPage(1);
  };

  // Handle filter by date range
  const handleFilter = (params: OrderSearchParams) => {
    setCurrentSearchParams(params);
    setPage(1);
  };

  // Reset search/filter and show all orders
  const handleReset = () => {
    setCurrentSearchParams(null);
    setPage(1);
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

  // Handle export to Excel
  const handleExport = async () => {
    setExportLoading(true);
    
    try {
      const blob = await OrderService.exportOrdersToExcel();
      
      // Create a download link and trigger it
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `orders_export_${new Date().toISOString().split('T')[0]}.xlsx`;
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
          />
          
          {totalPages > 1 && (
            <div className="mt-6 flex justify-center">
              <Pagination
                currentPage={page}
                totalPages={totalPages}
                onPageChange={handlePageChange}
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
