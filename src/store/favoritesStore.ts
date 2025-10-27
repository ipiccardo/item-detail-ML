import { create } from "zustand";
import { FavoriteProduct } from "@/types/favorites";

interface FavoritesState {
  favorites: FavoriteProduct[];
  isLoading: boolean;
  error: string | null;

  // Acciones
  addToFavorites: (productId: string) => void;
  removeFromFavorites: (productId: string) => void;
  toggleFavorite: (productId: string) => void;
  isFavorite: (productId: string) => boolean;
  clearFavorites: () => void;
}

export const useFavoritesStore = create<FavoritesState>()((set, get) => ({
  favorites: [],
  isLoading: false,
  error: null,

  // Agregar a favoritos
  addToFavorites: (productId: string): void => {
    set((state) => {
      if (state.favorites.some((fav) => fav.id === productId)) {
        return state; // Ya está en favoritos
      }
      const newFavorite = { id: productId, addedAt: new Date() };
      const newFavorites = [...state.favorites, newFavorite];
      // JSON.stringify convierte Date a string automáticamente
      localStorage.setItem("meli_favorites", JSON.stringify(newFavorites));
      return {
        favorites: newFavorites,
      };
    });
  },

  // Remover de favoritos
  removeFromFavorites: (productId: string): void => {
    set((state) => {
      const newFavorites = state.favorites.filter((fav) => fav.id !== productId);
      // JSON.stringify convierte Date a string automáticamente
      localStorage.setItem("meli_favorites", JSON.stringify(newFavorites));
      return {
        favorites: newFavorites,
      };
    });
  },

  // Alternar favorito
  toggleFavorite: (productId: string): void => {
    set((state) => {
      const isAlreadyFavorite = state.favorites.some((fav) => fav.id === productId);

      const newFavorites = isAlreadyFavorite
        ? state.favorites.filter((fav) => fav.id !== productId)
        : [...state.favorites, { id: productId, addedAt: new Date() }];

      // JSON.stringify convierte Date a string automáticamente
      localStorage.setItem("meli_favorites", JSON.stringify(newFavorites));

      return {
        favorites: newFavorites,
      };
    });
  },

  // Verificar si es favorito
  isFavorite: (productId: string): boolean => {
    return get().favorites.some((fav) => fav.id === productId);
  },

  // Limpiar favoritos
  clearFavorites: (): void => {
    localStorage.setItem("meli_favorites", JSON.stringify([]));
    set({ favorites: [] });
  },
}));

// Cargar favoritos del localStorage al iniciar
if (typeof window !== "undefined") {
  const stored = localStorage.getItem("meli_favorites");
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      const favorites: FavoriteProduct[] = parsed.map((fav: { id: string; addedAt: string }) => ({
        id: fav.id,
        addedAt: new Date(fav.addedAt),
      }));
      useFavoritesStore.setState({ favorites });
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error("Error loading favorites from localStorage:", err);
    }
  }
}
