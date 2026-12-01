import { useAuth } from '../../auth/context/AuthContext';
import { useFeedback } from '../../../shared/context/FeedbackProvider';
import { useCart } from '../../../shared/context/CartContext';
import { addToCart } from '../api/cart';

export function useAddToCart() {
  const { token, initGuest } = useAuth();
  const { notify } = useFeedback();
  const { refreshCart, openDrawer } = useCart();

  const addItem = async (book, quantity = 1) => {
    try {
      const activeToken = token || (await initGuest());
      await addToCart(activeToken, { bookId: book.id, quantity });
      await refreshCart();
      notify('success', `Đã thêm "${book.title}" vào giỏ hàng`);
    } catch (e) {
      notify('error', e.message || 'Không thể thêm vào giỏ hàng');
    }
  };

  return { addItem, openDrawer };
}