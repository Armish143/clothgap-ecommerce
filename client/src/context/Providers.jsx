import { useCallback, useEffect, useMemo, useState } from 'react';
import { AuthContext, CartContext, SettingsContext } from './contexts.js';
import * as api from '../api.js';

const DEFAULT_SETTINGS = {
  storeName: 'ClothGap',
  currency: 'Rs',
  shippingFee: 250,
  freeShippingOver: 5000,
  supportEmail: '',
  announcement: '',
};

const readCart = () => {
  try {
    const saved = JSON.parse(localStorage.getItem('cart') || '[]');
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
};

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // Only "loading" when there is a saved token to check.
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('token')));

  useEffect(() => {
    if (!localStorage.getItem('token')) return;
    api
      .getMe()
      .then((res) => setUser(res.data.user))
      .catch(() => localStorage.removeItem('token'))
      .finally(() => setLoading(false));
  }, []);

  const saveSession = (data) => {
    localStorage.setItem('token', data.token);
    setUser(data.user);
    return data.user;
  };

  const login = useCallback(async (form) => saveSession((await api.login(form)).data), []);
  const register = useCallback(async (form) => saveSession((await api.register(form)).data), []);
  const logout = useCallback(() => {
    localStorage.removeItem('token');
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, loading, login, register, logout }), [user, loading, login, register, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

function CartProvider({ children }) {
  const [items, setItems] = useState(readCart);

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(items));
  }, [items]);

  // The same product in two sizes is two separate cart lines.
  const addItem = useCallback((product, size, quantity = 1) => {
    const key = `${product._id}|${size || ''}`;
    setItems((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) => (i.key === key ? { ...i, quantity: Math.min(i.quantity + quantity, product.stock) } : i));
      }
      return [
        ...prev,
        {
          key,
          product: product._id,
          slug: product.slug,
          name: product.name,
          price: product.price,
          image: product.images?.[0] || '',
          size: size || '',
          stock: product.stock,
          quantity: Math.min(quantity, product.stock),
        },
      ];
    });
  }, []);

  const setQuantity = useCallback((key, quantity) => {
    setItems((prev) =>
      prev.map((i) => (i.key === key ? { ...i, quantity: Math.max(1, Math.min(quantity, i.stock || 99)) } : i))
    );
  }, []);

  const removeItem = useCallback((key) => setItems((prev) => prev.filter((i) => i.key !== key)), []);
  const clearCart = useCallback(() => setItems([]), []);

  const value = useMemo(() => {
    const count = items.reduce((sum, i) => sum + i.quantity, 0);
    const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    return { items, count, subtotal, addItem, setQuantity, removeItem, clearCart };
  }, [items, addItem, setQuantity, removeItem, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);

  useEffect(() => {
    api
      .fetchSettings()
      .then((res) => setSettings({ ...DEFAULT_SETTINGS, ...res.data }))
      .catch(() => {});
  }, []);

  const value = useMemo(() => {
    const money = (amount) => `${settings.currency} ${Math.round(Number(amount) || 0).toLocaleString('en-US')}`;
    return { settings, setSettings, money };
  }, [settings]);

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export default function Providers({ children }) {
  return (
    <SettingsProvider>
      <AuthProvider>
        <CartProvider>{children}</CartProvider>
      </AuthProvider>
    </SettingsProvider>
  );
}
