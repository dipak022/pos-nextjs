'use client';

import React, { useState } from 'react';
import { useProducts } from '@/hooks';
import { useCartStore } from '@/store/cart.store';
import posService from '@/services/pos.service';
import { formatCurrency } from '@/lib/utils';
import Loading from '@/components/ui/Loading';
import Alert from '@/components/ui/Alert';
import Button from '@/components/ui/Button';
import ProductSearch from '@/components/pos/ProductSearch';
import CartTable from '@/components/pos/CartTable';
import CartSummary from '@/components/pos/CartSummary';
import SaleSuccessModal from '@/components/pos/SaleSuccessModal';
import { ProcessSaleResponse } from '@/types';

export default function POSPage() {
  const { products, isLoading: loadingProducts } = useProducts();
  const { items, clearCart } = useCartStore();
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saleSuccess, setSaleSuccess] = useState<ProcessSaleResponse | null>(null);

  const handleProcessSale = async () => {
    if (items.length === 0) {
      setError('Please add at least one item to the cart');
      return;
    }

    try {
      setIsProcessing(true);
      setError(null);

      const saleData = {
        items: items.map((item) => ({
          product_id: item.product.id,
          quantity: item.quantity,
        })),
      };

      const response = await posService.processSale(saleData);
      
      if (response.success) {
        setSaleSuccess(response);
        clearCart();
      }
    } catch (err: any) {
      console.error('Sale processing error:', err);
      setError(err.error || err.message || 'Failed to process sale. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  if (loadingProducts) {
    return <Loading fullScreen text="Loading POS system..." />;
  }

  if (!products) {
    return (
      <div className="p-6">
        <Alert type="error" message="Failed to load products" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Point of Sale</h1>
        <p className="text-gray-600 mt-1">Add products and process sales</p>
      </div>

      {/* Error Alert */}
      {error && (
        <Alert
          type="error"
          message={error}
          onClose={() => setError(null)}
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Product Search & Cart */}
        <div className="lg:col-span-2 space-y-6">
          {/* Product Search */}
          <ProductSearch products={products} />

          {/* Cart Table */}
          <CartTable />
        </div>

        {/* Right: Cart Summary */}
        <div className="lg:col-span-1">
          <CartSummary
            onProcessSale={handleProcessSale}
            isProcessing={isProcessing}
          />
        </div>
      </div>

      {/* Sale Success Modal */}
      {saleSuccess && (
        <SaleSuccessModal
          saleData={saleSuccess}
          onClose={() => setSaleSuccess(null)}
        />
      )}
    </div>
  );
}