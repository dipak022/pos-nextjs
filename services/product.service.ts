import apiClient, { handleApiError } from '@/lib/api-client';
import { Product, ProductsResponse, ProductResponse } from '@/types';

export interface CreateProductData {
  name: string;
  price: number;
  stock: number;
  trade_offer_min_qty?: number;
  trade_offer_get_qty?: number;
  discount?: number;
  discount_or_trade_offer_start_date?: string;
  discount_or_trade_offer_end_date?: string;
}

class ProductService {
  /**
   * Get all products
   */
  async getAll(): Promise<Product[]> {
    try {
      const response = await apiClient.get<ProductsResponse>('/products');
      return response.data.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  /**
   * Get single product by ID
   */
  async getById(id: number): Promise<Product> {
    try {
      const response = await apiClient.get<ProductResponse>(`/products/${id}`);
      return response.data.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  /**
   * Create new product
   */
  async create(data: CreateProductData): Promise<Product> {
    try {
      const response = await apiClient.post<ProductResponse>('/products', data);
      return response.data.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  /**
   * Update existing product
   */
  async update(id: number, data: CreateProductData): Promise<Product> {
    try {
      const response = await apiClient.put<ProductResponse>(`/products/${id}`, data);
      return response.data.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  /**
   * Search products by name
   */
  search(query: string, products: Product[]): Product[] {
    if (!query.trim()) {
      return products;
    }
    
    const lowerQuery = query.toLowerCase();
    return products.filter((product) =>
      product.name.toLowerCase().includes(lowerQuery)
    );
  }

  /**
   * Check if product has low stock (below 10 for this example)
   */
  hasLowStock(product: Product, threshold: number = 10): boolean {
    return product.stock < threshold;
  }

  /**
   * Get products with active offers
   */
  getProductsWithActiveOffers(products: Product[]): Product[] {
    return products.filter((product) => product.active_offer.has_active_offer);
  }

  /**
   * Get products with low stock
   */
  getLowStockProducts(products: Product[], threshold: number = 10): Product[] {
    return products.filter((product) => this.hasLowStock(product, threshold));
  }
}

export default new ProductService();