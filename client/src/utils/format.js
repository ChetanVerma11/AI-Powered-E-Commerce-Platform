export const formatINR = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

export const getEffectivePrice = (product) => {
  if (!product) return 0;
  return product.discountPrice && product.discountPrice > 0 && product.discountPrice < product.price
    ? product.discountPrice
    : product.price;
};

export const getDiscountPercent = (product) => {
  if (!product || !product.discountPrice || product.discountPrice >= product.price) return 0;
  return Math.round(((product.price - product.discountPrice) / product.price) * 100);
};

export const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const getSessionId = () => {
  let id = localStorage.getItem('shopmind_chat_session');
  if (!id) {
    id = `sm-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    localStorage.setItem('shopmind_chat_session', id);
  }
  return id;
};

export const getRecentSearchesLocal = () => {
  try {
    return JSON.parse(localStorage.getItem('shopmind_recent_searches') || '[]');
  } catch {
    return [];
  }
};

export const saveRecentSearchLocal = (query) => {
  const q = String(query || '').trim();
  if (!q) return;
  const list = getRecentSearchesLocal().filter((item) => item.toLowerCase() !== q.toLowerCase());
  list.unshift(q);
  localStorage.setItem('shopmind_recent_searches', JSON.stringify(list.slice(0, 6)));
};

export const FALLBACK_IMG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="#F6F6F3"/><rect x="135" y="135" width="130" height="130" rx="14" fill="none" stroke="#C8C7BE" stroke-width="4"/><circle cx="176" cy="178" r="14" fill="#C8C7BE"/><path d="M150 245l45-48 30 30 22-22 28 40z" fill="#D8D7CE"/></svg>'
  );

export const STATUS_STYLES = {
  Pending: 'bg-warn-soft text-warn border-[#F4DFB6]',
  Confirmed: 'bg-[#EEF4FF] text-[#1D4ED8] border-[#C7D7FE]',
  Processing: 'bg-[#EEF4FF] text-[#1D4ED8] border-[#C7D7FE]',
  Shipped: 'bg-accent-soft text-accent border-accent-border',
  'Out for Delivery': 'bg-accent-soft text-accent border-accent-border',
  Delivered: 'bg-[#ECFDF3] text-[#067647] border-[#ABEFC6]',
  Cancelled: 'bg-danger-soft text-danger border-[#FECDCA]',
};
