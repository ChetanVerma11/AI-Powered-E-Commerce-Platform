import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Scale, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const CompareBar = () => {
  const { compareIds, clearCompare } = useStore();
  const location = useLocation();

  if (compareIds.length === 0 || location.pathname === '/compare') return null;

  return (
    <div className="fixed bottom-5 left-1/2 z-30 flex -translate-x-1/2 items-center gap-3 rounded-full border border-line-strong bg-white px-4 py-2 shadow-pop">
      <div className="flex items-center gap-2 text-sm font-medium text-ink">
        <Scale size={15} className="text-accent" />
        <span className="price-num">{compareIds.length}</span>
        <span className="hidden sm:inline">selected to compare</span>
      </div>
      <Link
        to="/compare"
        className="rounded-full bg-ink px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#2a2a27]"
      >
        Compare now
      </Link>
      <button
        onClick={clearCompare}
        className="rounded-full p-1 text-ink-subtle hover:bg-surface hover:text-ink"
        aria-label="Clear comparison list"
      >
        <X size={14} />
      </button>
    </div>
  );
};

export default CompareBar;
