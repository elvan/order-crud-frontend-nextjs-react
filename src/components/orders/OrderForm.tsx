import React, { useState, useEffect } from 'react';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { format } from 'date-fns';
import { Calendar as CalendarIcon, Plus, Trash2 } from 'lucide-react';

import { Order, OrderProduct } from '@/types/order';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';

// Validation schema for order product
const orderProductSchema = z.object({
  id: z.string().optional(),
  product_name: z.string().min(1, 'Product name is required'),
  qty: z.coerce.number().positive('Quantity must be positive'),
  price: z.coerce.number().positive('Price must be positive'),
  subtotal: z.coerce.number().optional(),
});

// Validation schema for the entire order form
const orderFormSchema = z.object({
  id: z.string().optional(),
  customer_name: z.string().min(1, 'Customer name is required'),
  order_date: z.date({
    required_error: 'Order date is required',
  }),
  grand_total: z.coerce.number().optional(),
  products: z.array(orderProductSchema).min(1, 'At least one product is required'),
});

type OrderFormValues = z.infer<typeof orderFormSchema>;

interface OrderFormProps {
  initialData?: Order;
  onSubmit: (data: Order) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
}

export function OrderForm({ initialData, onSubmit, onCancel, isSubmitting = false }: OrderFormProps) {
  // Initialize the form with default values or initial data
  const form = useForm<OrderFormValues>({
    resolver: zodResolver(orderFormSchema),
    defaultValues: {
      id: initialData?.id || undefined,
      customer_name: initialData?.customer_name || '',
      order_date: initialData?.order_date ? new Date(initialData.order_date) : new Date(),
      grand_total: initialData?.grand_total || 0,
      products: initialData?.products?.length 
        ? initialData.products.map(product => ({
            id: product.id,
            product_name: product.product_name,
            qty: product.qty,
            price: product.price,
            subtotal: product.subtotal,
          }))
        : [{ product_name: '', qty: 1, price: 0, subtotal: 0 }],
    },
  });

  // Setup field array for dynamic product rows
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'products',
  });

  // Watch products to calculate subtotals and grand total
  const products = form.watch('products');

  // Calculate subtotals and grand total
  useEffect(() => {
    // Update subtotals for all products
    products.forEach((product, index) => {
      const subtotal = product.qty * product.price;
      form.setValue(`products.${index}.subtotal`, subtotal);
    });

    // Calculate grand total
    const grandTotal = products.reduce((total, product) => {
      return total + (product.qty * product.price);
    }, 0);

    form.setValue('grand_total', grandTotal);
  }, [products, form]);

  // Format currency for display
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', { 
      style: 'currency', 
      currency: 'IDR',
      minimumFractionDigits: 0 
    }).format(amount);
  };

  // Handle form submission
  const handleSubmit = (values: OrderFormValues) => {
    // Format data for API
    const orderData: Order = {
      ...values,
      order_date: format(values.order_date, 'yyyy-MM-dd'),
      products: values.products.map(product => ({
        ...product,
        qty: Number(product.qty),
        price: Number(product.price),
        subtotal: Number(product.qty) * Number(product.price),
      })),
      grand_total: values.products.reduce((total, product) => {
        return total + (Number(product.qty) * Number(product.price));
      }, 0),
    };

    onSubmit(orderData);
  };

  // Add new product row
  const addProduct = () => {
    append({ product_name: '', qty: 1, price: 0, subtotal: 0 });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2">
          {/* Customer Name */}
          <FormField
            control={form.control}
            name="customer_name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Customer Name</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Enter customer name" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Order Date */}
          <FormField
            control={form.control}
            name="order_date"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Order Date</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        variant="outline"
                        className="w-full pl-3 text-left font-normal"
                      >
                        {field.value ? (
                          format(field.value, 'PPP')
                        ) : (
                          <span>Pick a date</span>
                        )}
                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={field.onChange}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Products Table */}
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[40%]">Product Name</TableHead>
                <TableHead>Quantity</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Subtotal</TableHead>
                <TableHead className="w-[100px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {fields.map((field, index) => (
                <TableRow key={field.id}>
                  {/* Product Name */}
                  <TableCell>
                    <FormField
                      control={form.control}
                      name={`products.${index}.product_name`}
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Input {...field} placeholder="Product name" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </TableCell>
                  
                  {/* Quantity */}
                  <TableCell>
                    <FormField
                      control={form.control}
                      name={`products.${index}.qty`}
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Input {...field} type="number" min="1" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </TableCell>
                  
                  {/* Price */}
                  <TableCell>
                    <FormField
                      control={form.control}
                      name={`products.${index}.price`}
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Input {...field} type="number" min="0" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </TableCell>
                  
                  {/* Subtotal (Read-only) */}
                  <TableCell>
                    <Input 
                      value={formatCurrency(products[index]?.subtotal || 0)} 
                      readOnly 
                      disabled
                    />
                  </TableCell>
                  
                  {/* Delete Product Button */}
                  <TableCell>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() => fields.length > 1 && remove(index)}
                      disabled={fields.length <= 1}
                    >
                      <Trash2 className="h-4 w-4" />
                      <span className="sr-only">Remove product</span>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Add Product Button */}
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="mt-2"
          onClick={addProduct}
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Product
        </Button>

        {/* Grand Total */}
        <div className="flex justify-end items-center space-x-4">
          <Label>Grand Total:</Label>
          <div className="font-semibold text-lg">
            {formatCurrency(form.watch('grand_total') || 0)}
          </div>
        </div>

        {/* Form Actions */}
        <div className="flex justify-end space-x-4">
          <Button 
            type="button" 
            variant="outline" 
            onClick={onCancel}
          >
            Cancel
          </Button>
          <Button 
            type="submit" 
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Saving...' : 'Save Order'}
          </Button>
        </div>
      </form>
    </Form>
  );
}
