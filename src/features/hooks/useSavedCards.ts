"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { deleteSavedCard, getSavedCards, saveCardToken, setDefaultCard } from "@/src/lib/api/payment";
import { ApiError, clearAuthToken } from "@/src/lib/api/client";
import type { SavedCard, SaveCardTokenPayload } from "@/src/types/payment";

interface UseSavedCardsReturn {
  cards: SavedCard[];
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
  saveCard: (payload: SaveCardTokenPayload) => Promise<SavedCard | null>;
  isSaving: boolean;
  saveError: string | null;
  removeCard: (cardId: string) => Promise<boolean>;
  isRemoving: boolean;
  removeError: string | null;
  setDefault: (cardId: string) => Promise<boolean>;
  isSettingDefault: boolean;
  setDefaultError: string | null;
}

export function useSavedCards(): UseSavedCardsReturn {
  const router = useRouter();
  const [cards, setCards] = useState<SavedCard[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isRemoving, setIsRemoving] = useState(false);
  const [removeError, setRemoveError] = useState<string | null>(null);
  const [isSettingDefault, setIsSettingDefault] = useState(false);
  const [setDefaultError, setSetDefaultError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    getSavedCards()
      .then((data) => {
        if (cancelled) return;
        setCards(data);
      })
      .catch((err) => {
        if (cancelled) return;
        if (err instanceof ApiError && err.status === 401) {
          clearAuthToken();
          router.push("/login");
          return;
        }
        setError(err instanceof Error ? err.message : "Failed to load saved cards.");
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadToken, router]);

  const refetch = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setReloadToken((t) => t + 1);
  }, []);

  const saveCard = useCallback(async (payload: SaveCardTokenPayload) => {
    setIsSaving(true);
    setSaveError(null);
    try {
      const card = await saveCardToken(payload);
      setCards((prev) => [card, ...prev]);
      return card;
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Failed to save card.");
      return null;
    } finally {
      setIsSaving(false);
    }
  }, []);

  const removeCard = useCallback(async (cardId: string) => {
    setIsRemoving(true);
    setRemoveError(null);
    try {
      await deleteSavedCard(cardId);
      setCards((prev) => prev.filter((card) => card.id !== cardId));
      return true;
    } catch (err) {
      setRemoveError(err instanceof Error ? err.message : "Failed to remove card.");
      return false;
    } finally {
      setIsRemoving(false);
    }
  }, []);

  // The backend response only confirms { id, is_default } — not the full card
  // or list — so the local card list is updated optimistically here (flip the
  // new default on, flip every other card off) rather than waiting on a
  // second round-trip.
  const setDefault = useCallback(async (cardId: string) => {
    setIsSettingDefault(true);
    setSetDefaultError(null);
    try {
      await setDefaultCard(cardId);
      setCards((prev) =>
        prev.map((card) => ({ ...card, isDefault: card.id === cardId }))
      );
      return true;
    } catch (err) {
      setSetDefaultError(err instanceof Error ? err.message : "Failed to set default card.");
      return false;
    } finally {
      setIsSettingDefault(false);
    }
  }, []);

  return {
    cards,
    isLoading,
    error,
    refetch,
    saveCard,
    isSaving,
    saveError,
    removeCard,
    isRemoving,
    removeError,
    setDefault,
    isSettingDefault,
    setDefaultError,
  };
}