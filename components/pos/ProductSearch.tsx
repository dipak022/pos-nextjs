'use client';

import React, { useState, useMemo } from 'react';
import { Search, Plus, Tag, Gift } from 'lucide-react';
import { Product } from '@/types';
import { useCartStore } from '@/store/cart.store';
import { formatCurrency } from '@/lib/utils';
import { useDebounce, useClickOutside } from '@/hooks';
import Button from '@/components/ui/Button';

interface ProductSearchProps {
  products: Product[];
}

export default function ProductSearch({ products }: ProductSearchProps) {
  const [query, setQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const debouncedQuery = useDebounce(query, 300);
  const { addItem } = useCartStore();
  const dropdownRef = useClickOutside<HTMLDivElement>(() => setShowDropdown(false));

  // Filter products based on search query
  const filteredProducts = useMemo(() => {
    if (!debouncedQuery.trim()) return [];

    const lowerQuery = debouncedQuery.toLowerCase();
    return products
      .filter(
        (product) =>
          product.name.toLowerCase().includes(lowerQuery) && product.stock > 0
      )
      .slice(0, 8); // Limit to 8 results
  }, [debouncedQuery, products]);

  const handleAddToCart = (product: Product) => {
    addItem(product, 1);
    setQuery('');
    setShowDropdown(false);
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Search Products</h2>

      <div className="relative" ref={dropdownRef}>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search by product name..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setShowDropdown(true);
            }}
            onFocus={() => setShowDropdown(true)}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        {/* Search Results Dropdown */}
        {showDropdown && query && (
          <div className="absolute z-10 w-full mt-2 bg-white border border-gray-200 rounded-lg shadow-lg max-h-96 overflow-y-auto">
            {filteredProducts.length > 0 ? (
              <div className="py-2">
                {filteredProducts.map((product) => (
                  <ProductSearchItem
                    key={product.id}
                    product={product}
                    onAdd={handleAddToCart}
                  />
                ))}
              </div>
            ) : (
              <div className="px-4 py-8 text-center text-gray-500">
                <p>No products found</p>
                <p className="text-sm mt-1">Try a different search term</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Quick Tips */}
      <div className="mt-4 p-3 bg-blue-50 rounded-lg">
        <p className="text-sm text-blue-800">
          💡 <strong>Tip:</strong> Start typing to search for products. Click or press Enter to add to cart.
        </p>
      </div>
    </div>
  );
}

interface ProductSearchItemProps {
  product: Product;
  onAdd: (product: Product) => void;
}

function ProductSearchItem({ product, onAdd }: ProductSearchItemProps) {
  const hasActiveOffer = product.active_offer.has_active_offer;
  const offerType = product.active_offer.offer_type;

  return (
    <button
      onClick={() => onAdd(product)}
      className="w-full px-4 py-3 hover:bg-gray-50 transition-colors text-left flex items-center justify-between group"
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <p className="font-medium text-gray-900 truncate">{product.name}</p>
          {hasActiveOffer && offerType === 'discount' && (
            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
              <Tag className="w-3 h-3 mr-1" />
              {product.discount?.percentage}% OFF
            </span>
          )}
          {hasActiveOffer && offerType === 'trade_offer' && (
            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-800">
              <Gift className="w-3 h-3 mr-1" />
              {product.trade_offer?.description}
            </span>
          )}
        </div>

        <div className="flex items-center gap-4 text-sm">
          <span className="text-gray-900 font-medium">
            {formatCurrency(product.price)}
          </span>
          {product.discount && (
            <span className="text-green-600 font-medium">
              {formatCurrency(product.discount.discounted_price)}
            </span>
          )}
          <span className="text-gray-500">
            Stock: {product.stock}
          </span>
        </div>
      </div>

      <div className="ml-4 flex-shrink-0">
        <div className="p-1.5 rounded-lg bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
          <Plus className="w-4 h-4" />
        </div>
      </div>
    </button>
  );
}