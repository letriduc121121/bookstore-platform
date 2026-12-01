import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { BookOpen, ShoppingBag, Star, CheckCircle2 } from 'lucide-react';
import { getStoreBook, getStoreBookReviews } from '../../api/catalog';
import { resolveMediaUrl } from '../../../../shared/api/http';
import { useAddToCart } from '../../../cart/hooks/useAddToCart';
import QuantityInput from '../../../cart/components/QuantityInput';

export default function BookDetailPage() {
  const { bookId } = useParams();
  const { addItem } = useAddToCart();
  const [book, setBook] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loadError, setLoadError] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    let active = true;
    getStoreBook(bookId)
      .then((detail) => { if (active) { setBook(detail); setLoadError(''); } })
      .catch((error) => { if (active) { setBook(null); setLoadError(error.message); } });
    getStoreBookReviews(bookId)
      .then((reviewPage) => { if (active) setReviews(reviewPage?.data || []); })
      .catch(() => { if (active) setReviews([]); });
    return () => { active = false; };
  }, [bookId]);

  const handleAddToCart = () => {
    if (!book) return;
    addItem(book, quantity);
  };

  return (
    <div className="container" style={{ paddingTop: 28, paddingBottom: 48 }}>
      {/* Breadcrumb */}
      <div style={{ marginBottom: 16, fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
        <Link to="/" style={{ color: 'var(--primary)', fontWeight: 600 }}>Trang chủ</Link>
        <span> / </span>
        <Link to="/books" style={{ color: 'var(--primary)', fontWeight: 600 }}>Sách</Link>
        <span> / Chi tiết</span>
      </div>

      {loadError && <p role="alert" style={{ color: '#b91c1c', marginBottom: 16 }}>{loadError}</p>}

      {!book ? (
        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: '48px 24px', textAlign: 'center', marginBottom: 28 }}>
          <BookOpen size={42} color="#94a3b8" style={{ margin: '0 auto 12px' }} />
          <h1 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: 6 }}>Đang tải...</h1>
          <Link to="/books" className="btn-outline">Quay lại danh sách sách</Link>
        </div>
      ) : (
        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 28, display: 'grid', gridTemplateColumns: '300px 1fr', gap: 32, marginBottom: 28 }}>
          {/* Ảnh bìa */}
          <div style={{ background: '#f8fafc', borderRadius: 10, overflow: 'hidden', minHeight: 360, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {book.coverUrl || (book.images && book.images[0]) ? (
              <img
                src={resolveMediaUrl(book.coverUrl || book.images[0])}
                alt={book.title}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              <BookOpen size={64} color="#cbd5e1" />
            )}
          </div>

          {/* Thông tin */}
          <div>
            <h1 style={{ fontSize: '1.625rem', fontWeight: 800, marginBottom: 6, lineHeight: 1.3 }}>{book.title}</h1>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: 12 }}>
              Tác giả: <strong>{book.authorName || book.author}</strong>
              {book.publisherName && <> &nbsp;·&nbsp; NXB: {book.publisherName}</>}
              {book.publishedYear && <> ({book.publishedYear})</>}
            </p>

            {/* Rating */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 16 }}>
              {[1,2,3,4,5].map((s) => (
                <Star key={s} size={15}
                  fill={s <= Math.round(book.averageRating || 0) ? '#f59e0b' : '#e2e8f0'}
                  color="#f59e0b" />
              ))}
              <span style={{ fontSize: '0.8125rem', color: '#64748b' }}>({book.ratingCount ?? 0} đánh giá)</span>
            </div>

            {/* Giá */}
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 12 }}>
              <span style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--primary)' }}>
                {Number(book.price).toLocaleString('vi-VN')}₫
              </span>
              {book.oldPrice && (
                <span style={{ fontSize: '1rem', color: '#94a3b8', textDecoration: 'line-through' }}>
                  {Number(book.oldPrice).toLocaleString('vi-VN')}₫
                </span>
              )}
            </div>

            {/* Tồn kho */}
            <p style={{ fontSize: '0.875rem', marginBottom: 20, color: book.stock > 0 ? '#059669' : '#dc2626', fontWeight: 600 }}>
              {book.stock > 0 ? `Còn ${book.stock} cuốn` : 'Hết hàng'}
            </p>

            {/* Mô tả */}
            {book.description && (
              <p style={{ fontSize: '0.875rem', color: '#475569', marginBottom: 24, lineHeight: 1.7 }}>
                {book.description}
              </p>
            )}

            {/* Thêm vào giỏ */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <QuantityInput
                value={quantity}
                onChange={setQuantity}
                commitOnType
                size="lg"
                ariaLabel="Số lượng sách muốn thêm vào giỏ"
              />

              <button
                type="button"
                onClick={handleAddToCart}
                disabled={!book.stock || book.stock <= 0}
                className="btn-primary"
                style={{ padding: '0 28px', height: 44, opacity: (!book.stock || book.stock <= 0) ? 0.5 : 1 }}
              >
                <ShoppingBag size={16} />
                Thêm vào giỏ hàng
              </button>
            </div>

            {/* Meta */}
            {(book.pageCount || book.language) && (
              <div style={{ marginTop: 20, display: 'flex', gap: 20, fontSize: '0.8125rem', color: '#64748b' }}>
                {book.pageCount && <span>📄 {book.pageCount} trang</span>}
                {book.language && <span>🌐 {book.language === 'vi' ? 'Tiếng Việt' : book.language}</span>}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Đánh giá */}
      <section style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 24 }}>
        <h2 style={{ fontSize: '1.125rem', fontWeight: 800, marginBottom: 16 }}>Đánh giá & Bình luận</h2>
        {reviews.length === 0 ? (
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', textAlign: 'center', padding: '16px 0' }}>
            Chưa có đánh giá nào cho cuốn sách này.
          </p>
        ) : (
          <div style={{ display: 'grid', gap: 12 }}>
            {reviews.map((rev) => (
              <div key={rev.id} style={{ padding: 14, border: '1px solid #f1f5f9', borderRadius: 8, background: '#fafafa' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <strong>{rev.displayName}</strong>
                    {rev.verifiedPurchase && (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.75rem', color: '#059669', fontWeight: 600 }}>
                        <CheckCircle2 size={13} /> Đã mua hàng
                      </span>
                    )}
                  </div>
                  <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                    {new Date(rev.createdAt).toLocaleDateString('vi-VN')}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: 2, marginBottom: 6 }}>
                  {[1,2,3,4,5].map((s) => (
                    <Star key={s} size={13} fill={s <= rev.rating ? '#f59e0b' : '#e2e8f0'} color="#f59e0b" />
                  ))}
                </div>
                <p style={{ fontSize: '0.875rem', color: '#1e293b' }}>{rev.content}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}