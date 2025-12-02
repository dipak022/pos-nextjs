import { useState, useEffect, useRef, RefObject } from 'react';
import useSWR from 'swr';
import productService from '@/services/product.service';
import { Product } from '@/types';

/**
 * Hook to fetch products with SWR (caching and revalidation)
 */
export function useProducts() {
  const { data, error, isLoading, mutate } = useSWR<Product[]>(
    '/products',
    () => productService.getAll(),
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: true,
      dedupingInterval: 60000, // 1 minute
    }
  );

  return {
    products: data,
    isLoading,
    isError: error,
    mutate,
  };
}

/**
 * Hook to fetch single product
 */
export function useProduct(id: number | null) {
  const { data, error, isLoading, mutate } = useSWR<Product | undefined>(
    id ? `/products/${id}` : null,
    id ? () => productService.getById(id) : null,
    {
      revalidateOnFocus: false,
    }
  );

  return {
    product: data,
    isLoading,
    isError: error,
    mutate,
  };
}

/**
 * Hook for debounced search
 */
export function useDebounce<T>(value: T, delay: number = 300): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

/**
 * Hook to detect click outside element
 */
export function useClickOutside<T extends HTMLElement = HTMLElement>(
  handler: () => void
): RefObject<T> {
  const ref = useRef<T>(null!);

  useEffect(() => {
    const listener = (event: MouseEvent | TouchEvent) => {
      const el = ref?.current;
      if (!el || el.contains(event.target as Node)) {
        return;
      }
      handler();
    };

    document.addEventListener('mousedown', listener);
    document.addEventListener('touchstart', listener);

    return () => {
      document.removeEventListener('mousedown', listener);
      document.removeEventListener('touchstart', listener);
    };
  }, [handler]);

  return ref;
}