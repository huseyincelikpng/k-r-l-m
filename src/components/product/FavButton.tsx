"use client";
import { useStore } from "@/components/cart/StoreProvider";
import { HeartIcon } from "@/components/ui/Icons";

export function FavButton({ productId, name, className = "fav-btn" }: { productId: string; name: string; className?: string }) {
  const { isFavorite, toggleFavorite, hydrated, toast } = useStore();
  const active = hydrated && isFavorite(productId);
  return (
    <button
      type="button"
      className={className}
      aria-pressed={active}
      aria-label={active ? `${name} favorilerden çıkar` : `${name} favorilere ekle`}
      onClick={() => {
        toggleFavorite(productId);
        toast(active ? "Favorilerden çıkarıldı" : "Favorilere eklendi");
      }}
    >
      <HeartIcon />
    </button>
  );
}
