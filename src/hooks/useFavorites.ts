import { UseFavoritesReturn } from "@/types/favorites";
import { useFavoritesStore } from "@/store/favoritesStore";

export const useFavorites = (): UseFavoritesReturn => {
  const favorites = useFavoritesStore((state) => state.favorites);
  const addToFavorites = useFavoritesStore((state) => state.addToFavorites);
  const removeFromFavorites = useFavoritesStore((state) => state.removeFromFavorites);
  const toggleFavorite = useFavoritesStore((state) => state.toggleFavorite);
  const isFavorite = useFavoritesStore((state) => state.isFavorite);
  const clearFavorites = useFavoritesStore((state) => state.clearFavorites);

  return {
    favorites,
    isLoading: false, // Con Zustand no necesitamos loading state
    error: null,
    addToFavorites,
    removeFromFavorites,
    toggleFavorite,
    isFavorite,
    clearFavorites,
  };
};
