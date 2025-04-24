'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import { OrderService } from '@/services/orderService';
import { Order } from '@/types/order';
import { OrderForm } from '@/components/orders/OrderForm';

export default function NewOrderPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (data: Order) => {
    setIsSubmitting(true);
    
    try {
      await OrderService.createOrder(data);
      toast.success('Order created successfully');
      router.push('/orders');
    } catch (error) {
      console.error('Error creating order:', error);
      toast.error('Failed to create order');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    router.push('/orders');
  };

  return (
    <div className="container py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Create New Order</h1>
        <p className="text-muted-foreground">Add a new order with products</p>
      </div>

      <div className="bg-card rounded-lg border p-6">
        <OrderForm
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          isSubmitting={isSubmitting}
        />
      </div>
    </div>
  );
}
