export interface OrderProduct {
  id?: string;
  order_id?: string;
  product_name: string;
  qty: number;
  price: number;
  subtotal: number;
}

export interface Order {
  id?: string;
  order_no?: string; // Auto-generated on the server
  customer_name: string;
  order_date: string | Date;
  grand_total: number;
  products: OrderProduct[];
  product_count?: number; // Number of products in the order
  createdAt?: string;
  updatedAt?: string;
}

export interface OrdersResponse {
  orders: Order[];
  page: number;
  pages: number;
  total: number;
}

export interface OrderSearchParams {
  order_no?: string;
  start_date?: string;
  end_date?: string;
  page?: number;
}
