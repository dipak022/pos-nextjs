'use client';

import React from 'react';
import { Trash2, Tag, Gift, ShoppingCart } from 'lucide-react';
import { useCartStore } from '@/store/cart.store';
import { formatCurrency, formatDateRange } from '@/lib/utils';

export default function CartTable() {
  const { items, updateQuantity, removeItem } = useCartStore();

  if (items.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
        <ShoppingCart className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Your cart is empty</h3>
        <p className="text-gray-600">Search and add products to start a sale</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900">Cart Items ({items.length})</h2>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Product
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Price
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Quantity
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Offer
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Subtotal
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {items.map((item) => {
              const product = item.product;
              const hasActiveOffer = product.active_offer.has_active_offer;
              const offerType = product.active_offer.offer_type;
              const subtotal = product.price * item.quantity;

              return (
                <tr key={product.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-medium text-gray-900">{product.name}</p>
                      <p className="text-sm text-gray-500">Stock: {product.stock}</p>
                    </div>
                  </td>

                  <td className="px-6 py-4">
                    <div>
                      <p className="text-gray-900 font-medium">
                        {formatCurrency(product.price)}
                      </p>
                      {product.discount && (
                        <p className="text-sm text-green-600">
                          {formatCurrency(product.discount.discounted_price)}
                        </p>
                      )}
                    </div>
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQuantity(product.id, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                        className="w-8 h-8 rounded-lg border border-gray-300 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                      >
                        -
                      </button>
                      
                      <input
                        type="number"
                        min="1"
                        max={product.stock}
                        value={item.quantity}
                        onChange={(e) => {
                          const value = parseInt(e.target.value);
                          if (!isNaN(value) && value >= 1 && value <= product.stock) {
                            updateQuantity(product.id, value);
                          }
                        }}
                        className="w-16 text-center border border-gray-300 rounded-lg px-2 py-1 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                      
                      <button
                        onClick={() => updateQuantity(product.id, item.quantity + 1)}
                        disabled={item.quantity >= product.stock}
                        className="w-8 h-8 rounded-lg border border-gray-300 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                      >
                        +
                      </button>
                    </div>
                    {item.quantity >= product.stock && (
                      <p className="text-xs text-orange-600 mt-1">Max stock reached</p>
                    )}
                  </td>

                  <td className="px-6 py-4">
                    {hasActiveOffer ? (
                      <div className="space-y-1">
                        {offerType === 'discount' && product.discount && (
                          <div className="flex items-center text-sm text-green-600">
                            <Tag className="w-4 h-4 mr-1" />
                            {product.discount.percentage}% OFF
                          </div>
                        )}
                        {offerType === 'trade_offer' && product.trade_offer && (
                          <div className="flex items-center text-sm text-purple-600">
                            <Gift className="w-4 h-4 mr-1" />
                            {product.trade_offer.description}
                          </div>
                        )}
                        {product.offer_period && (
                          <p className="text-xs text-gray-500">
                            {formatDateRange(
                              product.offer_period.start_date,
                              product.offer_period.end_date
                            )}
                          </p>
                        )}
                      </div>
                    ) : (
                      <span className="text-sm text-gray-400">No offer</span>
                    )}
                  </td>

                  <td className="px-6 py-4 text-right">
                    <p className="font-medium text-gray-900">
                      {formatCurrency(subtotal)}
                    </p>
                  </td>

                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => removeItem(product.id)}
                      className="text-red-600 hover:text-red-700 transition-colors"
                      title="Remove from cart"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}