import React, { useEffect, useCallback } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { format } from 'date-fns';
import { Calendar as CalendarIcon, Plus, Trash2 } from 'lucide-react';

import { Order } from '@/types/order';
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

  // Watch products to calculate grand total
  const products = form.watch('products');

  // Function to calculate subtotal for a single product
  const calculateSubtotal = (qty: number, price: number) => {
    return qty * price;
  };

  // Function to update subtotal and grand total - memoized to avoid dependency cycles
  const updateTotals = useCallback(() => {
    // Calculate grand total from all products
    const grandTotal = products.reduce((total, product) => {
      const qty = Number(product.qty) || 0;
      const price = Number(product.price) || 0;
      return total + (qty * price);
    }, 0);

    form.setValue('grand_total', grandTotal);
  }, [products, form]);

  // Calculate grand total whenever products change
  useEffect(() => {
    updateTotals();
  }, [products, updateTotals]);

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
    // First format products with all fields (including subtotal) for local use
    const formattedProducts = values.products.map(product => {
      const qty = Number(product.qty);
      const price = Number(product.price);
      const subtotal = qty * price;
      
      return {
        id: product.id,
        product_name: product.product_name,
        qty: qty,
        price: price,
        subtotal: subtotal
      };
    });
    
    // Calculate the grand total for local use
    const calculatedGrandTotal = formattedProducts.reduce((total, product) => {
      return total + product.subtotal;
    }, 0);

    // Create a complete Order object with all fields for TypeScript satisfaction
    const completeOrderData: Order = {
      id: values.id,
      customer_name: values.customer_name,
      order_date: format(values.order_date, 'yyyy-MM-dd'),
      grand_total: calculatedGrandTotal,
      products: formattedProducts,
    };
    
    // Now prepare the API payload by removing fields that should be calculated on the server
    // The backend validation schema doesn't allow subtotal or grand_total
    const apiPayload = {
      id: completeOrderData.id,
      customer_name: completeOrderData.customer_name,
      order_date: completeOrderData.order_date,
      products: completeOrderData.products.map(product => ({
        id: product.id,
        product_name: product.product_name,
        qty: product.qty,
        price: product.price
        // subtotal is intentionally omitted as it's calculated by the backend
      }))
      // grand_total is intentionally omitted as it's calculated by the backend
    };

    // Send the API-compatible payload to the parent component
    onSubmit(apiPayload as Order);
  };

  // Add new product row
  const addProduct = () => {
    append({ product_name: '', qty: 1, price: 0, subtotal: 0 });
    // Force update totals after adding a new product
    setTimeout(() => updateTotals(), 0);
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
                            <Input
                              {...field}
                              type="number"
                              min="1"
                              onChange={(e) => {
                                field.onChange(e);
                                const qty = Number(e.target.value) || 0;
                                const price = Number(form.getValues(`products.${index}.price`)) || 0;
                                const subtotal = calculateSubtotal(qty, price);
                                form.setValue(`products.${index}.subtotal`, subtotal);
                                updateTotals();
                              }}
                            />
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
                            <Input
                              {...field}
                              type="number"
                              min="0"
                              onChange={(e) => {
                                field.onChange(e);
                                const price = Number(e.target.value) || 0;
                                const qty = Number(form.getValues(`products.${index}.qty`)) || 0;
                                const subtotal = calculateSubtotal(qty, price);
                                form.setValue(`products.${index}.subtotal`, subtotal);
                                updateTotals();
                              }}
                            />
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
