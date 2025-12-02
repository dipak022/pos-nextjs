'use client';

import React, { useState } from 'react';
import { useProducts } from '@/hooks';
import { Product } from '@/types';
import { formatCurrency, formatDateRange } from '@/lib/utils';
import Link from 'next/link';
import Loading from '@/components/ui/Loading';
import Alert from '@/components/ui/Alert';
import Button from '@/components/ui/Button';
import ProductFormModal from '@/components/products/ProductFormModal';
import { Package, AlertTriangle, Tag, Gift, ShoppingCart, ArrowRight, Search, Plus, Edit } from 'lucide-react';


export default function ProductsPage() {
  const { products, isLoading, isError, mutate } = useProducts();
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleCreateClick = () => {
    setSelectedProduct(null);
    setIsModalOpen(true);
  };

  const handleEditClick = (product: Product) => {
    setSelectedProduct(product);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setSelectedProduct(null);
  };

  const handleSuccess = () => {
    mutate(); // Refresh products list
    setSuccessMessage(
      selectedProduct 
        ? 'Product updated successfully!' 
        : 'Product created successfully!'
    );
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  if (isLoading) {
    return <Loading fullScreen text="Loading products..." />;
  }

  if (isError || !products) {
    return (
      <div className="p-6">
        <Alert type="error" message="Failed to load products. Please try again." />
      </div>
    );
  }

  // Filter products based on search
  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Categorize products
  const lowStockProducts = filteredProducts.filter((p) => p.stock < 10);
  const productsWithOffers = filteredProducts.filter((p) => p.active_offer.has_active_offer);
  const quickActions = [
    {
      title: 'Start New Sale',
      description: 'Process customer transactions',
      icon: ShoppingCart,
      href: '/dashboard/pos',
      color: 'blue',
    },
    {
      title: 'View Products',
      description: 'Manage product inventory',
      icon: Package,
      href: '/dashboard/products',
      color: 'purple',
    },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Products</h1>
          <p className="text-gray-600 mt-1">
            Manage your product inventory ({filteredProducts.length} products)
          </p>
        </div>
        <Button onClick={handleCreateClick}>
          <Plus className="w-5 h-5 mr-2" />
          Add Product
        </Button>
      </div>

      {/* Success Message */}
      {successMessage && (
        <Alert
          type="success"
          message={successMessage}
          onClose={() => setSuccessMessage(null)}
        />
      )}

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
        <input
          type="text"
          placeholder="Search products by name..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Products</p>
              <p className="text-2xl font-bold text-gray-900">{filteredProducts.length}</p>
            </div>
            <Package className="w-8 h-8 text-blue-600" />
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Low Stock Items</p>
              <p className="text-2xl font-bold text-orange-600">{lowStockProducts.length}</p>
            </div>
            <AlertTriangle className="w-8 h-8 text-orange-600" />
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Active Offers</p>
              <p className="text-2xl font-bold text-green-600">{productsWithOffers.length}</p>
            </div>
            <Gift className="w-8 h-8 text-green-600" />
          </div>
        </div>
      </div>

      {/* Low Stock Alert */}
      {lowStockProducts.length > 0 && (
        <Alert
          type="warning"
          title="Low Stock Warning"
          message={`${lowStockProducts.length} product(s) are running low on stock. Please restock soon.`}
        />
      )}

      {/* Quick Actions */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {quickActions.map((action) => {
            const Icon = action.icon;
            const colorClasses = {
              blue: 'bg-blue-600 hover:bg-blue-700',
              purple: 'bg-purple-600 hover:bg-purple-700',
            };

            return (
              <Link
                key={action.title}
                href={action.href}
                className={`${colorClasses[action.color as keyof typeof colorClasses]} text-white rounded-lg p-6 flex items-center justify-between transition-colors group`}
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
                    <Icon className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">{action.title}</h3>
                    <p className="text-sm opacity-90">{action.description}</p>
                  </div>
                </div>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
            );
          })}
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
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
                  Stock
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Offer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredProducts.map((product) => (
                <ProductRow 
                  key={product.id} 
                  product={product} 
                  onEdit={() => handleEditClick(product)}
                />
              ))}
            </tbody>
          </table>
        </div>

        {filteredProducts.length === 0 && (
          <div className="text-center py-12">
            <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No products found</p>
          </div>
        )}
      </div>

      {/* Product Form Modal */}
      <ProductFormModal
        product={selectedProduct}
        isOpen={isModalOpen}
        onClose={handleModalClose}
        onSuccess={handleSuccess}
      />
    </div>
  );
}

interface ProductRowProps {
  product: Product;
  onEdit: () => void;
}

function ProductRow({ product, onEdit }: ProductRowProps) {
  const isLowStock = product.stock < 10;
  const hasActiveOffer = product.active_offer.has_active_offer;

  return (
    <tr className="hover:bg-gray-50">
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="flex items-center">
          <div className="flex-shrink-0 w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
            <Package className="w-6 h-6 text-blue-600" />
          </div>
          <div className="ml-4">
            <div className="text-sm font-medium text-gray-900">{product.name}</div>
            <div className="text-sm text-gray-500">ID: {product.id}</div>
          </div>
        </div>
      </td>

      <td className="px-6 py-4 whitespace-nowrap">
        <div>
          <div className="text-sm font-medium text-gray-900">
            {formatCurrency(product.price)}
          </div>
          {product.discount && (
            <div className="text-sm text-green-600">
              {formatCurrency(product.discount.discounted_price)} ({product.discount.percentage}% off)
            </div>
          )}
        </div>
      </td>

      <td className="px-6 py-4 whitespace-nowrap">
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            isLowStock
              ? 'bg-orange-100 text-orange-800'
              : 'bg-green-100 text-green-800'
          }`}
        >
          {isLowStock && <AlertTriangle className="w-3 h-3 mr-1" />}
          {product.stock} units
        </span>
      </td>

      <td className="px-6 py-4">
        {hasActiveOffer ? (
          <div className="space-y-1">
            {product.active_offer.offer_type === 'discount' && product.discount && (
              <div className="flex items-center text-sm text-green-600">
                <Tag className="w-4 h-4 mr-1" />
                {product.discount.percentage}% Discount
              </div>
            )}
            {product.active_offer.offer_type === 'trade_offer' && product.trade_offer && (
              <div className="flex items-center text-sm text-purple-600">
                <Gift className="w-4 h-4 mr-1" />
                {product.trade_offer.description}
              </div>
            )}
            {product.offer_period && (
              <div className="text-xs text-gray-500">
                {formatDateRange(
                  product.offer_period.start_date,
                  product.offer_period.end_date
                )}
              </div>
            )}
          </div>
        ) : (
          <span className="text-sm text-gray-400">No active offer</span>
        )}
      </td>

      <td className="px-6 py-4 whitespace-nowrap">
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            product.stock > 0
              ? 'bg-green-100 text-green-800'
              : 'bg-red-100 text-red-800'
          }`}
        >
          {product.stock > 0 ? 'In Stock' : 'Out of Stock'}
        </span>
      </td>

      <td className="px-6 py-4 whitespace-nowrap text-right">
        <button
          onClick={onEdit}
          className="inline-flex items-center px-3 py-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
        >
          <Edit className="w-4 h-4 mr-1" />
          Edit
        </button>
      </td>
    </tr>
  );
}