import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useAuth } from '../../features/auth/context/AuthContext';
import * as cartApi from '../../features/cart/api/cart';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { token } = useAuth();
  const [cart, setCart] = useState({ items: [], totalQuantity: 0, totalAmount: 0 });
  const [drawerOpen, setDrawerOpen] = useState(false);

  const refreshCart = useCallback(async () => {
    if (!token) { setCart({ items: [], totalQuantity: 0, totalAmount: 0 }); return; }
    try {
      const data = await cartApi.getCart(token);
      setCart({
        items: data?.items || [],
        totalQuantity: data?.totalQuantity || 0,
        totalAmount: data?.totalAmount || 0,
      });
    } catch {
      setCart({ items: [], totalQuantity: 0, totalAmount: 0 });
    }
  }, [token]);

  useEffect(() => { refreshCart(); }, [refreshCart]);

  const openDrawer = () => setDrawerOpen(true);
  const closeDrawer = () => setDrawerOpen(false);

  return (
    <CartContext.Provider value={{ cart, refreshCart, drawerOpen, openDrawer, closeDrawer }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);