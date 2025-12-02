import apiClient, { handleApiError } from '@/lib/api-client';
import { ProcessSaleRequest, ProcessSaleResponse } from '@/types';

class POSService {
  /**
   * Process a sale transaction
   */
  async processSale(saleData: ProcessSaleRequest): Promise<ProcessSaleResponse> {
    try {
      const response = await apiClient.post<ProcessSaleResponse>('/pos', saleData);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  /**
   * Calculate subtotal before discounts
   */
  calculateSubtotal(items: Array<{ price: number; quantity: number }>): number {
    return items.reduce((total, item) => total + item.price * item.quantity, 0);
  }

  /**
   * Format currency
   */
  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  }
}

export default new POSService();