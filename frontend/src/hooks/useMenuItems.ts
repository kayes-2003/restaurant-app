
cat > /home/claude/restaurant-app/frontend/src/hooks/useMenuItems.ts << 'TSEOF'
import { useState, useEffect } from 'react';
import { menuApi } from '../services/api';
import { MenuItem, Category } from '../types';

interface UseMenuItemsOptions {
  category?: string;
  search?: string;
  featured?: boolean;
}

export function useMenuItems(options: UseMenuItemsOptions = {}) {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      setError(null);
      try {
        const params: Record<string, string> = {};
        if (options.category) params.category = options.category;
        if (options.search) params.search = options.search;
        const [itemsRes, categoriesRes] = await Promise.all([
          menuApi.getItems(params),
          menuApi.getCategories(),
        ]);
        let data = itemsRes.data as MenuItem[];
        if (options.featured) data = data.filter(i => i.is_featured);
        setItems(data);
        setCategories(categoriesRes.data as Category[]);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [options.category, options.search, options.featured]);

  return { items, categories, loading, error };
}
TSEOF
