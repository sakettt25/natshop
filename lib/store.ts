import { create } from 'zustand';
import { ICartItem } from '@/models/CartItem';

interface CartStatistics {
  total: number;
  totalPrice: number;
  averagePrice: number;
  sourceBreakdown: Record<string, number>;
}

interface CartStore {
  items: ICartItem[];
  isLoading: boolean;
  error: string | null;
  statistics: CartStatistics | null;

  // State setters
  setItems: (items: ICartItem[]) => void;
  addItem: (item: ICartItem) => void;
  removeItem: (id: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setStatistics: (stats: CartStatistics | null) => void;
  clearError: () => void;

  // API methods
  fetchCart: () => Promise<void>;
  addToCart: (url: string, metadata?: any) => Promise<void>;
  deleteItem: (id: string) => Promise<void>;
}

export const useCartStore = create<CartStore>((set, get) => ({
  items: [],
  isLoading: false,
  error: null,
  statistics: null,

  setItems: (items) => set({ items }),
  addItem: (item) =>
    set((state) => ({
      items: [item, ...state.items],
      statistics: state.statistics
        ? {
            ...state.statistics,
            total: state.statistics.total + 1,
            totalPrice: state.statistics.totalPrice + (item.price || 0),
            averagePrice:
              (state.statistics.totalPrice + (item.price || 0)) /
              (state.statistics.total + 1),
          }
        : null,
    })),
  removeItem: (id) =>
    set((state) => {
      const itemToRemove = state.items.find(
        (item) => (item._id as any).toString() === id
      );
      return {
        items: state.items.filter((item) => (item._id as any).toString() !== id),
        statistics: state.statistics && itemToRemove
          ? {
              ...state.statistics,
              total: state.statistics.total - 1,
              totalPrice: state.statistics.totalPrice - (itemToRemove.price || 0),
              averagePrice:
                state.statistics.total > 1
                  ? (state.statistics.totalPrice - (itemToRemove.price || 0)) /
                    (state.statistics.total - 1)
                  : 0,
            }
          : state.statistics,
      };
    }),

  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),
  setStatistics: (stats) => set({ statistics: stats }),
  clearError: () => set({ error: null }),

  fetchCart: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await fetch('/api/cart', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.error || `Failed to fetch cart (${response.status})`
        );
      }

      const data = await response.json();
      const { items, statistics } = data.data || data;

      set({
        items: items || [],
        statistics: statistics || null,
        isLoading: false,
      });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to fetch cart';
      set({
        error: errorMessage,
        isLoading: false,
      });
      throw error;
    }
  },

  addToCart: async (url: string, metadata?: any) => {
    set({ isLoading: true, error: null });
    try {
      // Validate URL before sending
      try {
        new URL(url);
      } catch {
        throw new Error('Please provide a valid URL');
      }

      const response = await fetch('/api/cart/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url,
          title: metadata?.title || undefined,
          price: metadata?.price ? parseFloat(metadata.price) : undefined,
          image: metadata?.image || undefined,
          source: metadata?.source || undefined,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.error ||
            errorData.message ||
            `Failed to add to cart (${response.status})`
        );
      }

      const data = await response.json();
      const item = data.data?.item || data.item;

      if (item) {
        get().addItem(item);
      }

      set({ isLoading: false });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to add to cart';
      set({
        error: errorMessage,
        isLoading: false,
      });
      throw error;
    }
  },

  deleteItem: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await fetch(`/api/cart/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.error ||
            errorData.message ||
            `Failed to delete item (${response.status})`
        );
      }

      get().removeItem(id);
      set({ isLoading: false });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to delete item';
      set({
        error: errorMessage,
        isLoading: false,
      });
      throw error;
    }
  },
}));
