// User types
export interface User {
  id: number;
  name: string;
  email: string;
  created_at: string;
}

export interface AuthResponse {
  status: boolean;
  message: string;
  data: {
    user: User;
    token: string;
    token_type: string;
  };
}

// Product types
export interface TradeOffer {
  min_quantity: number;
  get_quantity: number;
  description: string;
}

export interface Discount {
  percentage: number;
  discounted_price: number;
}

export interface OfferPeriod {
  start_date: string;
  end_date: string;
}

export interface ActiveOffer {
  has_active_offer: boolean;
  offer_type: 'discount' | 'trade_offer' | null;
}

export interface Product {
  id: number;
  name: string;
  price: number;
  stock: number;
  trade_offer?: TradeOffer;
  discount?: Discount;
  offer_period?: OfferPeriod;
  active_offer: ActiveOffer;
  created_at: string;
  updated_at: string;
}

export interface ProductsResponse {
  data: Product[];
}

export interface ProductResponse {
  success: boolean;
  data: Product;
}

// POS types
export interface POSItem {
  product_id: number;
  quantity: number;
}

export interface SaleItemBreakdown {
  product_id: number;
  product_name: string;
  quantity: number;
  free_quantity: number;
  unit_price: number;
  discounted_unit_price: number;
  discount_percentage: number | null;
  discount_amount: number;
  subtotal: number;
  offer_type: 'discount' | 'trade_offer' | null;
  offer_details: string;
}

export interface ProcessSaleRequest {
  items: POSItem[];
}

export interface ProcessSaleResponse {
  success: boolean;
  message: string;
  data: {
    sale_id: number;
    subtotal: number;
    total_discount: number;
    total: number;
    items: SaleItemBreakdown[];
    created_at: string;
  };
}

// Cart types for frontend
export interface CartItem {
  product: Product;
  quantity: number;
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: Record<string, string[]>;
  error?: string;
}