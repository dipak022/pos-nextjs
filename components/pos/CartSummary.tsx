'use client';

import React from 'react';
import { ShoppingBag, Trash2 } from 'lucide-react';
import { useCartStore } from '@/store/cart.store';
import { formatCurrency } from '@/lib/utils';
import Button from '@/components/ui/Button';

interface CartSummaryProps {
  onProcessSale: () => void;
  isProcessing: boolean;
}

export default function CartSummary({ onProcessSale, isProcessing }: CartSummaryProps) {
  const { items, getSubtotal, clearCart } = useCartStore();
  
  const subtotal = getSubtotal();
  const itemCount = items.reduce((total, item) => total + item.quantity, 0);

  // Calculate estimated discount (this is approximate, actual discount comes from backend)
  const estimatedDiscount = items.reduce((total, item) => {
    const product = item.product;
    if (product.active_offer.has_active_offer && product.discount) {
      const discountPerUnit = product.price - product.discount.discounted_price;
      return total + discountPerUnit * item.quantity;
    }
    // For trade offers, we can't calculate here as it depends on backend logic
    return total;
  }, 0);

  const estimatedTotal = subtotal - estimatedDiscount;

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 sticky top-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
        <ShoppingBag className="w-5 h-5 mr-2" />
        Order Summary
      </h2>

      <div className="space-y-4 mb-6">
        {/* Items Count */}
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Items in cart</span>
          <span className="font-medium text-gray-900">{itemCount}</span>
        </div>

        <div className="border-t border-gray-200 pt-4 space-y-3">
          {/* Subtotal */}
          <div className="flex justify-between">
            <span className="text-gray-600">Subtotal</span>
            <span className="font-medium text-gray-900">
              {formatCurrency(subtotal)}
            </span>
          </div>

          {/* Estimated Discount */}
          {estimatedDiscount > 0 && (
            <div className="flex justify-between text-green-600">
              <span>Estimated Discount</span>
              <span className="font-medium">
                -{formatCurrency(estimatedDiscount)}
              </span>
            </div>
          )}

          {/* Total */}
          <div className="flex justify-between text-lg font-semibold pt-3 border-t border-gray-200">
            <span className="text-gray-900">Estimated Total</span>
            <span className="text-blue-600">
              {formatCurrency(estimatedTotal)}
            </span>
          </div>
        </div>
      </div>

      {estimatedDiscount > 0 && (
        <div className="mb-4 p-3 bg-green-50 rounded-lg">
          <p className="text-sm text-green-800">
            💰 You&apos;re saving approximately {formatCurrency(estimatedDiscount)} with active offers!
          </p>
        </div>
      )}

      <div className="space-y-3">
        <Button
          onClick={onProcessSale}
          disabled={items.length === 0}
          isLoading={isProcessing}
          fullWidth
          size="lg"
        >
          <ShoppingBag className="w-5 h-5 mr-2" />
          Process Sale
        </Button>

        <Button
          onClick={() => {
            if (confirm('Are you sure you want to clear the cart?')) {
              clearCart();
            }
          }}
          variant="secondary"
          disabled={items.length === 0 || isProcessing}
          fullWidth
        >
          <Trash2 className="w-4 h-4 mr-2" />
          Clear Cart
        </Button>
      </div>

      {/* Notes */}
      <div className="mt-6 p-4 bg-blue-50 rounded-lg">
        <p className="text-xs text-blue-800">
          <strong>Note:</strong> Final discount and total will be calculated when you process the sale, including trade offers.
        </p>
      </div>
    </div>
  );
}