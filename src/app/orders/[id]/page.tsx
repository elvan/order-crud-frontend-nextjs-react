'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import { OrderService } from '@/services/orderService';
import { Order } from '@/types/order';
import { OrderForm } from '@/components/orders/OrderForm';

interface PageProps {
  params: {
    id: string;
  };
}

export default function EditOrderPage({ params }: PageProps) {
  const router = useRouter();
  const { id } = params;
  
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const data = await OrderService.fetchOrderById(id);
        setOrder(data);
      } catch (err) {
        console.error('Error fetching order:', err);
        setError('Failed to load order details');
        toast.error('Failed to load order details');
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [id]);

  const handleSubmit = async (data: Order) => {
    setIsSubmitting(true);
    
    try {
      await OrderService.updateOrder(id, data);
      toast.success('Order updated successfully');
      router.push('/orders');
    } catch (error) {
      console.error('Error updating order:', error);
      toast.error('Failed to update order');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    router.push('/orders');
  };

  if (loading) {
    return (
      <div className="container py-10">
        <div className="h-72 flex items-center justify-center">
          <div className="flex flex-col items-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            <p className="mt-4 text-muted-foreground">Loading order details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="container py-10">
        <div className="bg-destructive/10 text-destructive p-6 rounded-md">
          <h3 className="text-lg font-medium">Error</h3>
          <p>{error || 'Order not found'}</p>
          <button 
            className="mt-4 px-4 py-2 bg-primary text-primary-foreground rounded"
            onClick={() => router.push('/orders')}
          >
            Back to Orders
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Edit Order</h1>
        <p className="text-muted-foreground">Order #{order.order_no}</p>
      </div>

      <div className="bg-card rounded-lg border p-6">
        <OrderForm
          initialData={order}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          isSubmitting={isSubmitting}
        />
      </div>
    </div>
  );
}
