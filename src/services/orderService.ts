import { Order, OrdersResponse, OrderSearchParams } from '@/types/order';
import { SortDirection, SortField } from '@/components/orders/OrderTable';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

/**
 * Service for handling order-related API requests
 */
export const OrderService = {
  /**
   * Fetch orders with pagination and sorting
   */
  async fetchOrders(params: {
    page?: number;
    sort_field?: SortField;
    sort_direction?: SortDirection;
  } = {}): Promise<OrdersResponse> {
    const { page = 1, sort_field, sort_direction } = params;
    let url = `${API_URL}/orders?page=${page}`;
    
    // Add sorting parameters if provided
    if (sort_field && sort_direction) {
      url += `&sort=${sort_field}&dir=${sort_direction}`;
    }
    
    const response = await fetch(url);
    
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
   * Search orders by order number with sorting support
   */
  async searchOrders(params: OrderSearchParams & {
    sort_field?: SortField;
    sort_direction?: SortDirection;
  }): Promise<OrdersResponse> {
    const { order_no, page = 1, sort_field, sort_direction } = params;
    let url = `${API_URL}/orders/search?`;
    
    if (order_no) {
      url += `order_no=${encodeURIComponent(order_no)}`;
    }
    
    // Add pagination
    url += `&page=${page}`;
    
    // Add sorting parameters if provided
    if (sort_field && sort_direction) {
      url += `&sort=${sort_field}&dir=${sort_direction}`;
    }
    
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error('Failed to search orders');
    }
    
    return response.json();
  },

  /**
   * Filter orders by date range with sorting support
   */
  async filterOrdersByDate(params: OrderSearchParams & {
    sort_field?: SortField;
    sort_direction?: SortDirection;
  }): Promise<OrdersResponse> {
    const { start_date, end_date, page = 1, sort_field, sort_direction } = params;
    
    if (!start_date || !end_date) {
      throw new Error('Start date and end date are required');
    }
    
    let url = `${API_URL}/orders/filter?start_date=${encodeURIComponent(start_date)}&end_date=${encodeURIComponent(end_date)}`;
    
    // Add pagination
    url += `&page=${page}`;
    
    // Add sorting parameters if provided
    if (sort_field && sort_direction) {
      url += `&sort=${sort_field}&dir=${sort_direction}`;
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
  exportOrdersToExcel: async (params?: { 
    order_no?: string; 
    start_date?: string; 
    end_date?: string; 
    sort?: string; 
    dir?: string; 
  }): Promise<Blob> => {
    // Construct query string from params
    const queryParams = new URLSearchParams();
    
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value) queryParams.append(key, value);
      });
    }
    
    const queryString = queryParams.toString() ? `?${queryParams.toString()}` : '';
    
    const response = await fetch(`${API_URL}/orders/export/excel${queryString}`, {
      method: 'GET',
    });

    if (!response.ok) {
      throw new Error('Failed to export orders');
    }

    return await response.blob();
  },
};
