import { Order, OrdersResponse, OrderSearchParams } from '@/types/order';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

/**
 * Service for handling order-related API requests
 */
export const OrderService = {
  /**
   * Fetch orders with pagination
   */
  async fetchOrders(page: number = 1): Promise<OrdersResponse> {
    const response = await fetch(`${API_URL}/orders?page=${page}`);
    
    if (!response.ok) {
      throw new Error('Failed to fetch orders');
    }
    
    return response.json();
  },

  /**
   * Fetch a single order by ID
   */
  async fetchOrderById(id: string): Promise<Order> {
    const response = await fetch(`${API_URL}/orders/${id}`);
    
    if (!response.ok) {
      throw new Error('Failed to fetch order details');
    }
    
    return response.json();
  },

  /**
   * Create a new order
   */
  async createOrder(orderData: Order): Promise<Order> {
    const response = await fetch(`${API_URL}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(orderData),
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Failed to create order');
    }
    
    return response.json();
  },

  /**
   * Update an existing order
   */
  async updateOrder(id: string, orderData: Order): Promise<Order> {
    const response = await fetch(`${API_URL}/orders/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(orderData),
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Failed to update order');
    }
    
    return response.json();
  },

  /**
   * Delete an order
   */
  async deleteOrder(id: string): Promise<{ message: string }> {
    const response = await fetch(`${API_URL}/orders/${id}`, {
      method: 'DELETE',
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Failed to delete order');
    }
    
    return response.json();
  },

  /**
   * Search orders by order number
   */
  async searchOrders(params: OrderSearchParams): Promise<OrdersResponse> {
    let url = `${API_URL}/orders/search?`;
    
    if (params.order_no) {
      url += `order_no=${encodeURIComponent(params.order_no)}`;
    }
    
    if (params.page) {
      url += `&page=${params.page}`;
    }
    
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error('Failed to search orders');
    }
    
    return response.json();
  },

  /**
   * Filter orders by date range
   */
  async filterOrdersByDate(params: OrderSearchParams): Promise<OrdersResponse> {
    if (!params.start_date || !params.end_date) {
      throw new Error('Start date and end date are required');
    }
    
    let url = `${API_URL}/orders/filter?start_date=${encodeURIComponent(params.start_date)}&end_date=${encodeURIComponent(params.end_date)}`;
    
    if (params.page) {
      url += `&page=${params.page}`;
    }
    
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error('Failed to filter orders by date');
    }
    
    return response.json();
  },

  /**
   * Export orders to Excel
   */
  async exportOrdersToExcel(): Promise<Blob> {
    const response = await fetch(`${API_URL}/orders/export/excel`);
    
    if (!response.ok) {
      throw new Error('Failed to export orders to Excel');
    }
    
    return response.blob();
  }
};
