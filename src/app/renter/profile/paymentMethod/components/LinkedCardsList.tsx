"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CreditCard, Plus, Trash2 } from "lucide-react";

export interface LinkedCard {
  id: string;
  brand: string;
  last4: string;
  accentClass: string;
}

interface LinkedCardsListProps {
  cards: LinkedCard[];
  onRemove?: (id: string) => void;
  onAddNew?: () => void;
}

function LinkedCardRow({
  card,
  onRemove,
}: {
  card: LinkedCard;
  onRemove?: (id: string) => void;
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
            className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${card.accentClass}`}
          >
            <CreditCard className="w-4.5 h-4.5 text-white" />
          </div>
          <div>
            <p className="text-sm font-semibold text-[#1A1A1A]">{card.brand}</p>
            <p className="text-xs text-[#9CA3AF] mt-0.5">•••• {card.last4}</p>
          </div>
        </div>

        <button
          onClick={() => onRemove?.(card.id)}
          aria-label={`Remove ${card.brand}`}
          className="text-[#DC2626]/70 hover:text-[#DC2626] transition-colors cursor-pointer"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );
}

export default function LinkedCardsList({ cards, onRemove, onAddNew }: LinkedCardsListProps) {
  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-[#1A1A1A] font-bold text-base">Linked Cards</h2>
        <button className="text-xs font-semibold text-[#C5A572] hover:underline cursor-pointer">
          Manage All
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-[#EDEBE6] px-5">
        <AnimatePresence initial={false}>
          {cards.map((card) => (
            <LinkedCardRow key={card.id} card={card} onRemove={onRemove} />
          ))}
        </AnimatePresence>
      </div>

      <motion.button
        onClick={onAddNew}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.98 }}
        className="w-full mt-3 flex items-center justify-center gap-2 border border-dashed border-[#EDEBE6] text-[#5E6470] hover:border-[#C5A572] hover:text-[#1B2A41] font-medium text-sm py-3 rounded-xl transition-colors cursor-pointer"
      >
        <Plus className="w-4 h-4" />
        Add New Payment Method
      </motion.button>
    </div>
  );
}