'use client';

import React from 'react';
import Link from 'next/link';
import { useProducts } from '@/hooks';
import { Package, AlertTriangle, Gift, ShoppingCart, ArrowRight } from 'lucide-react';
import Loading from '@/components/ui/Loading';
import Alert from '@/components/ui/Alert';

export default function DashboardPage() {
  const { products, isLoading, isError } = useProducts();

  if (isLoading) {
    return <Loading fullScreen text="Loading dashboard..." />;
  }

  if (isError || !products) {
    return (
      <div className="p-6">
        <Alert type="error" message="Failed to load dashboard data" />
      </div>
    );
  }

  // Calculate statistics
  const totalProducts = products.length;
  const lowStockProducts = products.filter((p) => p.stock < 10).length;
  const activeOffers = products.filter((p) => p.active_offer.has_active_offer).length;
  const outOfStock = products.filter((p) => p.stock === 0).length;

  const stats = [
    {
      label: 'Total Products',
      value: totalProducts,
      icon: Package,
      color: 'blue',
      href: '/dashboard/products',
    },
    {
      label: 'Low Stock Items',
      value: lowStockProducts,
      icon: AlertTriangle,
      color: 'orange',
      href: '/dashboard/products',
    },
    {
      label: 'Active Offers',
      value: activeOffers,
      icon: Gift,
      color: 'green',
      href: '/dashboard/products',
    },
    {
      label: 'Out of Stock',
      value: outOfStock,
      icon: Package,
      color: 'red',
      href: '/dashboard/products',
    },
  ];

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
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">Welcome back! Here's an overview of your store.</p>
      </div>

      {/* Statistics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          const colorClasses = {
            blue: 'bg-blue-50 text-blue-600',
            orange: 'bg-orange-50 text-orange-600',
            green: 'bg-green-50 text-green-600',
            red: 'bg-red-50 text-red-600',
          };

          return (
            <Link
              key={stat.label}
              href={stat.href}
              className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">{stat.label}</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
                </div>
                <div className={`p-3 rounded-lg ${colorClasses[stat.color as keyof typeof colorClasses]}`}>
                  <Icon className="w-6 h-6" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Alerts */}
      {lowStockProducts > 0 && (
        <Alert
          type="warning"
          title="Low Stock Alert"
          message={`You have ${lowStockProducts} product(s) running low on stock. Consider restocking soon.`}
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

      {/* Recent Products with Active Offers */}
      {activeOffers > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Active Offers</h2>
          <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Product
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Offer Type
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Details
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Stock
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {products
                    .filter((p) => p.active_offer.has_active_offer)
                    .slice(0, 5)
                    .map((product) => (
                      <tr key={product.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <p className="font-medium text-gray-900">{product.name}</p>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            product.active_offer.offer_type === 'discount'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-purple-100 text-purple-800'
                          }`}>
                            {product.active_offer.offer_type === 'discount' ? 'Discount' : 'Trade Offer'}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          {product.active_offer.offer_type === 'discount' && product.discount && (
                            <p className="text-sm text-gray-900">{product.discount.percentage}% OFF</p>
                          )}
                          {product.active_offer.offer_type === 'trade_offer' && product.trade_offer && (
                            <p className="text-sm text-gray-900">{product.trade_offer.description}</p>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-sm text-gray-900">{product.stock} units</span>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}