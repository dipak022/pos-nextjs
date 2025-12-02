'use client';

import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { X, Package, Calendar } from 'lucide-react';
import { Product } from '@/types';
import productService from '@/services/product.service';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Alert from '@/components/ui/Alert';

const productSchema = z.object({
  name: z.string().min(1, 'Product name is required'),
  price: z.number().min(0, 'Price must be positive'),
  stock: z.number().int().min(0, 'Stock must be a positive integer'),
  offer_type: z.enum(['none', 'discount', 'trade_offer']),
  discount: z.number().min(0).max(100).optional(),
  trade_offer_min_qty: z.number().int().min(1).optional(),
  trade_offer_get_qty: z.number().int().min(1).optional(),
  discount_or_trade_offer_start_date: z.string().optional(),
  discount_or_trade_offer_end_date: z.string().optional(),
}).refine((data) => {
  if (data.offer_type === 'discount' && !data.discount) {
    return false;
  }
  if (data.offer_type === 'trade_offer' && (!data.trade_offer_min_qty || !data.trade_offer_get_qty)) {
    return false;
  }
  return true;
}, {
  message: 'Please fill all required offer fields',
});

type ProductFormData = z.infer<typeof productSchema>;

interface ProductFormModalProps {
  product?: Product | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function ProductFormModal({
  product,
  isOpen,
  onClose,
  onSuccess,
}: ProductFormModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isEdit = !!product;

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: '',
      price: 0,
      stock: 0,
      offer_type: 'none',
    },
  });

  const offerType = watch('offer_type');

  // Load product data for edit
  useEffect(() => {
    if (isEdit && product) {
      reset({
        name: product.name,
        price: product.price,
        stock: product.stock,
        offer_type: product.active_offer.offer_type || 'none',
        discount: product.discount?.percentage,
        trade_offer_min_qty: product.trade_offer?.min_quantity,
        trade_offer_get_qty: product.trade_offer?.get_quantity,
        discount_or_trade_offer_start_date: product.offer_period?.start_date 
          ? new Date(product.offer_period.start_date).toISOString().slice(0, 16) 
          : '',
        discount_or_trade_offer_end_date: product.offer_period?.end_date 
          ? new Date(product.offer_period.end_date).toISOString().slice(0, 16) 
          : '',
      });
    } else {
      reset({
        name: '',
        price: 0,
        stock: 0,
        offer_type: 'none',
      });
    }
  }, [product, isEdit, reset]);

  const onSubmit = async (data: ProductFormData) => {
    try {
      setIsSubmitting(true);
      setError(null);

      // Prepare API payload
      const payload: any = {
        name: data.name,
        price: data.price,
        stock: data.stock,
      };

      // Add offer data based on type
      if (data.offer_type === 'discount' && data.discount) {
        payload.discount = data.discount;
        payload.discount_or_trade_offer_start_date = data.discount_or_trade_offer_start_date 
          ? new Date(data.discount_or_trade_offer_start_date).toISOString().replace('T', ' ').slice(0, 19)
          : null;
        payload.discount_or_trade_offer_end_date = data.discount_or_trade_offer_end_date 
          ? new Date(data.discount_or_trade_offer_end_date).toISOString().replace('T', ' ').slice(0, 19)
          : null;
      } else if (data.offer_type === 'trade_offer') {
        payload.trade_offer_min_qty = data.trade_offer_min_qty;
        payload.trade_offer_get_qty = data.trade_offer_get_qty;
        payload.discount_or_trade_offer_start_date = data.discount_or_trade_offer_start_date 
          ? new Date(data.discount_or_trade_offer_start_date).toISOString().replace('T', ' ').slice(0, 19)
          : null;
        payload.discount_or_trade_offer_end_date = data.discount_or_trade_offer_end_date 
          ? new Date(data.discount_or_trade_offer_end_date).toISOString().replace('T', ' ').slice(0, 19)
          : null;
      }

      if (isEdit && product) {
        await productService.update(product.id, payload);
      } else {
        await productService.create(payload);
      }

      onSuccess();
      onClose();
    } catch (err: any) {
      console.error('Form submission error:', err);
      setError(err.message || 'Failed to save product');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Package className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                {isEdit ? 'Edit Product' : 'Create New Product'}
              </h2>
              <p className="text-sm text-gray-500">
                {isEdit ? 'Update product information' : 'Add a new product to inventory'}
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

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
          {error && (
            <Alert type="error" message={error} onClose={() => setError(null)} />
          )}

          {/* Basic Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">Basic Information</h3>
            
            <Input
              label="Product Name"
              placeholder="Enter product name"
              error={errors.name?.message}
              {...register('name')}
            />

            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Price"
                type="number"
                step="0.01"
                placeholder="0.00"
                error={errors.price?.message}
                {...register('price', { valueAsNumber: true })}
              />

              <Input
                label="Stock Quantity"
                type="number"
                placeholder="0"
                error={errors.stock?.message}
                {...register('stock', { valueAsNumber: true })}
              />
            </div>
          </div>

          {/* Offer Type Selection */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">Offer Configuration</h3>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Offer Type
              </label>
              <select
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                {...register('offer_type')}
              >
                <option value="none">No Offer</option>
                <option value="discount">Discount</option>
                <option value="trade_offer">Trade Offer (Buy X Get Y)</option>
              </select>
            </div>

            {/* Discount Fields */}
            {offerType === 'discount' && (
              <div className="p-4 bg-green-50 rounded-lg space-y-4">
                <Input
                  label="Discount Percentage (%)"
                  type="number"
                  step="0.01"
                  max="100"
                  placeholder="0.00"
                  error={errors.discount?.message}
                  {...register('discount', { valueAsNumber: true })}
                />
              </div>
            )}

            {/* Trade Offer Fields */}
            {offerType === 'trade_offer' && (
              <div className="p-4 bg-purple-50 rounded-lg space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Buy Quantity (Min)"
                    type="number"
                    placeholder="e.g., 3"
                    error={errors.trade_offer_min_qty?.message}
                    {...register('trade_offer_min_qty', { valueAsNumber: true })}
                  />

                  <Input
                    label="Get Quantity (Free)"
                    type="number"
                    placeholder="e.g., 1"
                    error={errors.trade_offer_get_qty?.message}
                    {...register('trade_offer_get_qty', { valueAsNumber: true })}
                  />
                </div>
                <p className="text-sm text-purple-700">
                  Example: Buy 3 Get 1 Free
                </p>
              </div>
            )}

            {/* Offer Period */}
            {offerType !== 'none' && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
                  <Calendar className="w-4 h-4" />
                  <span>Offer Period</span>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Start Date & Time"
                    type="datetime-local"
                    error={errors.discount_or_trade_offer_start_date?.message}
                    {...register('discount_or_trade_offer_start_date')}
                  />

                  <Input
                    label="End Date & Time"
                    type="datetime-local"
                    error={errors.discount_or_trade_offer_end_date?.message}
                    {...register('discount_or_trade_offer_end_date')}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Form Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              isLoading={isSubmitting}
            >
              {isEdit ? 'Update Product' : 'Create Product'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}