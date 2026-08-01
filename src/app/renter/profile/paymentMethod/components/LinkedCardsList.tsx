"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CreditCard, Plus, Trash2, Star } from "lucide-react";

export interface LinkedCard {
  id: string;
  brand: string;
  last4: string;
  isDefault?: boolean;
}

interface LinkedCardsListProps {
  cards: LinkedCard[];
  isLoading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  onRemove?: (id: string) => void;
  onAddNew?: () => void;
  onSetDefault?: (id: string) => void;
  isSettingDefault?: boolean;
}

function getBrandAccentClass(brand: string): string {
  const normalized = brand.toLowerCase();
  if (normalized.includes("visa")) return "bg-[#1B2A41]";
  if (normalized.includes("master")) return "bg-[#B8935A]";
  return "bg-[#5E6470]";
}

function LinkedCardRow({
  card,
  onRemove,
  onSetDefault,
  isSettingDefault,
}: {
  card: LinkedCard;
  onRemove?: (id: string) => void;
  onSetDefault?: (id: string) => void;
  isSettingDefault?: boolean;
}) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, height: 0, marginTop: 0, marginBottom: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="overflow-hidden"
    >
      <div className="flex items-center justify-between py-3.5 border-b border-gray-50 last:border-0">
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${getBrandAccentClass(card.brand)}`}
          >
            <CreditCard className="w-4.5 h-4.5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <p className="text-sm font-semibold text-[#1A1A1A]">{card.brand}</p>
              {card.isDefault && (
                <span className="flex items-center gap-1 text-[10px] font-bold text-[#C5A572] bg-[#FDFBF7] border border-[#EDE8E0] px-2 py-0.5 rounded-full">
                  <Star className="w-2.5 h-2.5 fill-current" />
                  Default
                </span>
              )}
            </div>
            <p className="text-xs text-[#9CA3AF] mt-0.5">•••• {card.last4}</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {!card.isDefault && onSetDefault && (
            <button
              onClick={() => onSetDefault(card.id)}
              disabled={isSettingDefault}
              className="text-xs font-semibold text-[#C5A572] hover:underline cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Set as default
            </button>
          )}
          <button
            onClick={() => onRemove?.(card.id)}
            aria-label={`Remove ${card.brand}`}
            className="text-[#DC2626]/70 hover:text-[#DC2626] transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

function CardRowSkeleton() {
  return (
    <div className="flex items-center justify-between py-3.5 border-b border-gray-50 last:border-0 animate-pulse">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-gray-200/70 shrink-0" />
        <div>
          <div className="h-3.5 w-28 bg-gray-200/70 rounded mb-2" />
          <div className="h-3 w-14 bg-gray-200/70 rounded" />
        </div>
      </div>
    </div>
  );
}

export default function LinkedCardsList({
  cards,
  isLoading,
  error,
  onRetry,
  onRemove,
  onAddNew,
  onSetDefault,
  isSettingDefault,
}: LinkedCardsListProps) {
  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-[#1A1A1A] font-bold text-base">Linked Cards</h2>
        <button className="text-xs font-semibold text-[#C5A572] hover:underline cursor-pointer">
          Manage All
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-[#EDEBE6] px-5">
        {isLoading ? (
          <>
            <CardRowSkeleton />
            <CardRowSkeleton />
          </>
        ) : error ? (
          <div className="py-8 text-center">
            <p className="text-sm text-red-600 mb-3">{error}</p>
            {onRetry && (
              <button
                onClick={onRetry}
                className="text-xs font-semibold text-[#C5A572] hover:underline cursor-pointer"
              >
                Try Again
              </button>
            )}
          </div>
        ) : cards.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-sm text-[#9CA3AF]">No saved cards</p>
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {cards.map((card) => (
              <LinkedCardRow
                key={card.id}
                card={card}
                onRemove={onRemove}
                onSetDefault={onSetDefault}
                isSettingDefault={isSettingDefault}
              />
            ))}
          </AnimatePresence>
        )}
      </div>

      {onAddNew && (
        <motion.button
          onClick={onAddNew}
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          className="w-full mt-3 flex items-center justify-center gap-2 border border-dashed border-[#EDEBE6] text-[#5E6470] hover:border-[#C5A572] hover:text-[#1B2A41] font-medium text-sm py-3 rounded-xl transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add New Payment Method
        </motion.button>
      )}
    </div>
  );
}