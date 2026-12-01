import { ShoppingBag, Star } from 'lucide-react';
import { resolveMediaUrl } from '../../../shared/api/http';

export default function ProductCard({ title, author, price, rating = 0, reviewCount, image, isNew = false, badgeText, stock, onAddToCart }) {
  const outOfStock = stock !== undefined && stock <= 0;
  const stars = Math.round(Number(rating) || 0);
  return (
    <article className={`product-card ${outOfStock ? 'is-out' : ''}`}>
      {(isNew || badgeText) && !outOfStock && <span className="product-badge">{badgeText || 'Mới'}</span>}
      {outOfStock && <span className="product-badge out">Hết hàng</span>}
      <div className="product-image">{image ? <img src={resolveMediaUrl(image)} alt={title} loading="lazy" /> : <span>Chưa có ảnh bìa</span>}</div>
      <div className="product-info">
        <h3>{title}</h3>{author && <p className="product-author">{author}</p>}
        {rating > 0 && <div className="product-rating">{[0, 1, 2, 3, 4].map((i) => <Star key={i} size={14} fill={i < stars ? '#f59e0b' : 'none'} color={i < stars ? '#f59e0b' : '#cbd5e1'} />)}{reviewCount > 0 && <small>({reviewCount})</small>}</div>}
        <div className="product-bottom"><strong>{price}</strong><button aria-label="Thêm vào giỏ" disabled={outOfStock} onClick={(e) => { e.preventDefault(); e.stopPropagation(); onAddToCart?.(); }}><ShoppingBag size={16} /></button></div>
      </div>
    </article>
  );
}
