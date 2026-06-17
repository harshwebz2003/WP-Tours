"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiGet, apiPost, apiDelete } from "@/lib/api";
import { useAuth } from "./useAuth";
import toast from "react-hot-toast";

interface WishlistItem {
  id: string;
  type: "destination" | "package" | "hotel";
  itemId: string;
  name: string;
  image: string;
  price?: number;
  slug: string;
  createdAt: string;
}

export function useWishlist() {
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();

  // ============================================================
  // FETCH WISHLIST
  // ============================================================
  const { data: wishlistData, isLoading } = useQuery({
    queryKey: ["wishlist"],
    queryFn: () => apiGet<WishlistItem[]>("/wishlist"),
    enabled: isAuthenticated,
    staleTime: 1000 * 60 * 5,
  });

  const wishlist = wishlistData?.data || [];

  // ============================================================
  // ADD TO WISHLIST
  // ============================================================
  const addMutation = useMutation({
    mutationFn: (data: { type: "destination" | "package" | "hotel"; itemId: string }) =>
      apiPost("/wishlist", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wishlist"] });
      toast.success("Added to wishlist");
    },
    onError: () => {
      toast.error("Failed to add to wishlist");
    },
  });

  // ============================================================
  // REMOVE FROM WISHLIST
  // ============================================================
  const removeMutation = useMutation({
    mutationFn: (wishlistId: string) => apiDelete(`/wishlist/${wishlistId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wishlist"] });
      toast.success("Removed from wishlist");
    },
    onError: () => {
      toast.error("Failed to remove from wishlist");
    },
  });

  // ============================================================
  // TOGGLE WISHLIST
  // ============================================================
  const toggle = (type: "destination" | "package" | "hotel", itemId: string) => {
    if (!isAuthenticated) {
      toast.error("Please login to save to wishlist");
      return;
    }
    const existing = wishlist.find(
      (item) => item.itemId === itemId && item.type === type
    );
    if (existing) {
      removeMutation.mutate(existing.id);
    } else {
      addMutation.mutate({ type, itemId });
    }
  };

  // ============================================================
  // CHECK IF IN WISHLIST
  // ============================================================
  const isInWishlist = (type: "destination" | "package" | "hotel", itemId: string): boolean => {
    return wishlist.some((item) => item.itemId === itemId && item.type === type);
  };

  return {
    wishlist,
    isLoading,
    toggle,
    isInWishlist,
    isAdding: addMutation.isPending,
    isRemoving: removeMutation.isPending,
    count: wishlist.length,
  };
}
