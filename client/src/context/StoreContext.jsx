import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';

const StoreContext = createContext(null);

const emptyCart = {
  items: [],
  itemCount: 0,
  originalSubtotal: 0,
  subtotal: 0,
  productDiscount: 0,
  couponDiscount: 0,
  discount: 0,
  couponCode: '',
  shipping: 0,
  tax: 0,
  total: 0,
};

export const StoreProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [cart, setCart] = useState(emptyCart);
  const [wishlist, setWishlist] = useState([]);
  const [compareIds, setCompareIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('shopmind_compare') || '[]');
    } catch {
      return [];
    }
  });
  const [toasts, setToasts] = useState([]);
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);
  const [aiContextProduct, setAiContextProduct] = useState(null);
  const [couponCode, setCouponCode] = useState('');

  const showToast = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const fetchCart = useCallback(
    async (coupon = couponCode) => {
      if (!isAuthenticated) {
        setCart(emptyCart);
        return;
      }
      try {
        const { data } = await api.get('/cart', { params: coupon ? { coupon } : {} });
        setCart(data.cart || emptyCart);
      } catch {
        // silent fail
      }
    },
    [isAuthenticated, couponCode]
  );

  const fetchWishlist = useCallback(async () => {
    if (!isAuthenticated) {
      setWishlist([]);
      return;
    }
    try {
      const { data } = await api.get('/wishlist');
      setWishlist(data.products || []);
    } catch {
      // silent fail
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchCart();
    fetchWishlist();
  }, [isAuthenticated, fetchCart, fetchWishlist]);

  useEffect(() => {
    localStorage.setItem('shopmind_compare', JSON.stringify(compareIds));
  }, [compareIds]);

  const addToCart = async (productId, quantity = 1) => {
    if (!isAuthenticated) {
      showToast('Please sign in to add items to your cart.', 'info');
      return { ok: false, needsAuth: true };
    }
    try {
      const { data } = await api.post('/cart', { productId, quantity });
      setCart(data.cart);
      showToast(data.message || 'Added to cart.');
      return { ok: true };
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to add item to cart.', 'error');
      return { ok: false };
    }
  };

  const updateCartQuantity = async (productId, quantity) => {
    try {
      const { data } = await api.put(`/cart/${productId}`, { quantity, coupon: couponCode });
      setCart(data.cart);
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not update quantity.', 'error');
    }
  };

  const removeFromCart = async (productId) => {
    try {
      const { data } = await api.delete(`/cart/${productId}`);
      setCart(data.cart);
      showToast('Removed from cart.');
    } catch {
      showToast('Could not remove item.', 'error');
    }
  };

  const clearCart = async () => {
    try {
      const { data } = await api.delete('/cart/clear');
      setCart(data.cart);
      setCouponCode('');
    } catch {
      showToast('Could not clear cart.', 'error');
    }
  };

  const applyCoupon = async (code) => {
    const clean = String(code || '').trim().toUpperCase();
    setCouponCode(clean);
    await fetchCart(clean);
    if (!clean) return;
    if (['SHOPMIND10', 'WELCOME500', 'FIRST15'].includes(clean)) {
      showToast(`Coupon ${clean} applied!`);
    } else {
      showToast('Invalid coupon code. Try SHOPMIND10, WELCOME500, or FIRST15.', 'error');
    }
  };

  const isInWishlist = (productId) => wishlist.some((p) => String(p._id) === String(productId));

  const toggleWishlist = async (productId) => {
    if (!isAuthenticated) {
      showToast('Please sign in to save items to your wishlist.', 'info');
      return { ok: false, needsAuth: true };
    }
    try {
      const { data } = await api.post('/wishlist/toggle', { productId });
      setWishlist(data.products || []);
      showToast(data.message);
      return { ok: true, added: data.added };
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not update wishlist.', 'error');
      return { ok: false };
    }
  };

  const moveWishlistToCart = async (productId) => {
    try {
      const { data } = await api.post(`/wishlist/${productId}/move-to-cart`);
      setWishlist(data.products || []);
      await fetchCart();
      showToast('Moved item to cart.');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not move item to cart.', 'error');
    }
  };

  const toggleCompare = (productId) => {
    setCompareIds((prev) => {
      if (prev.includes(productId)) {
        showToast('Removed from comparison.');
        return prev.filter((id) => id !== productId);
      }
      if (prev.length >= 4) {
        showToast('You can compare up to 4 products at a time.', 'info');
        return prev;
      }
      showToast('Added to compare list.');
      return [...prev, productId];
    });
  };

  const clearCompare = () => setCompareIds([]);

  const openAssistant = (productContext = null) => {
    setAiContextProduct(productContext);
    setAiDrawerOpen(true);
  };

  return (
    <StoreContext.Provider
      value={{
        cart,
        wishlist,
        compareIds,
        toasts,
        couponCode,
        aiDrawerOpen,
        aiContextProduct,
        setAiDrawerOpen,
        openAssistant,
        showToast,
        dismissToast,
        fetchCart,
        fetchWishlist,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        applyCoupon,
        isInWishlist,
        toggleWishlist,
        moveWishlistToCart,
        toggleCompare,
        clearCompare,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
};
