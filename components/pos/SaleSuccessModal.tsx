'use client';

import React from 'react';
import { CheckCircle, X, Tag, Gift, Printer } from 'lucide-react';
import { ProcessSaleResponse } from '@/types';
import { formatCurrency, formatDate } from '@/lib/utils';
import Button from '@/components/ui/Button';

interface SaleSuccessModalProps {
  saleData: ProcessSaleResponse;
  onClose: () => void;
}

export default function SaleSuccessModal({ saleData, onClose }: SaleSuccessModalProps) {
  const { data } = saleData;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="bg-green-50 px-6 py-4 border-b border-green-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center">
              <CheckCircle className="w-7 h-7 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-green-900">Sale Completed!</h2>
              <p className="text-sm text-green-700">
                Transaction ID: #{data.sale_id}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-blue-50 rounded-lg p-4">
              <p className="text-sm text-blue-600 mb-1">Subtotal</p>
              <p className="text-2xl font-bold text-blue-900">
                {formatCurrency(data.subtotal)}
              </p>
            </div>
            <div className="bg-green-50 rounded-lg p-4">
              <p className="text-sm text-green-600 mb-1">Total Savings</p>
              <p className="text-2xl font-bold text-green-900">
                {formatCurrency(data.total_discount)}
              </p>
            </div>
            <div className="bg-purple-50 rounded-lg p-4">
              <p className="text-sm text-purple-600 mb-1">Final Total</p>
              <p className="text-2xl font-bold text-purple-900">
                {formatCurrency(data.total)}
              </p>
            </div>
          </div>

          {/* Items Breakdown */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">
              Items Breakdown
            </h3>
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Product
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Qty
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Price
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Offer
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                      Total
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {data.items.map((item, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <p className="font-medium text-gray-900">{item.product_name}</p>
                      </td>
                      <td className="px-4 py-3">
                        <div>
                          <p className="text-gray-900">{item.quantity}</p>
                          {item.free_quantity > 0 && (
                            <p className="text-xs text-green-600">
                              +{item.free_quantity} free
                            </p>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div>
                          <p className="text-gray-900">
                            {formatCurrency(item.unit_price)}
                          </p>
                          {item.discounted_unit_price < item.unit_price && (
                            <p className="text-sm text-green-600">
                              {formatCurrency(item.discounted_unit_price)}
                            </p>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        {item.offer_type === 'discount' && (
                          <div className="flex items-center text-sm text-green-600">
                            <Tag className="w-4 h-4 mr-1" />
                            {item.discount_percentage}% OFF
                          </div>
                        )}
                        {item.offer_type === 'trade_offer' && (
                          <div className="flex items-center text-sm text-purple-600">
                            <Gift className="w-4 h-4 mr-1" />
                            Trade Offer
                          </div>
                        )}
                        {!item.offer_type && (
                          <span className="text-sm text-gray-400">No offer</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <p className="font-medium text-gray-900">
                          {formatCurrency(item.subtotal)}
                        </p>
                        {item.discount_amount > 0 && (
                          <p className="text-sm text-green-600">
                            Saved: {formatCurrency(item.discount_amount)}
                          </p>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Offer Details */}
          {data.items.some((item) => item.offer_details) && (
            <div className="bg-purple-50 rounded-lg p-4">
              <h4 className="font-semibold text-purple-900 mb-2">Applied Offers:</h4>
              <ul className="space-y-1">
                {data.items
                  .filter((item) => item.offer_details)
                  .map((item, index) => (
                    <li key={index} className="text-sm text-purple-800">
                      • {item.product_name}: {item.offer_details}
                    </li>
                  ))}
              </ul>
            </div>
          )}

          {/* Timestamp */}
          <div className="text-center text-sm text-gray-500">
            Completed at {formatDate(data.created_at)}
          </div>
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
          <Button
            onClick={handlePrint}
            variant="secondary"
          >
            <Printer className="w-4 h-4 mr-2" />
            Print Receipt
          </Button>
          <Button onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}