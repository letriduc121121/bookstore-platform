import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  ArrowRight,
  Truck,
  ShieldCheck,
  Headphones,
  PackageSearch,
  Calendar,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import ProductCard from '../../components/ProductCard';
import { useAddToCart } from '../../../cart/hooks/useAddToCart';
import { getStoreBooks, getStoreCategories } from '../../api/catalog';

export default function HomePage() {
  const { addItem } = useAddToCart();
  const [categories, setCategories] = useState([]);
  const [newReleases, setNewReleases] = useState([]);

  useEffect(() => {
    Promise.all([getStoreCategories(), getStoreBooks({ size: 8 })])
      .then(([cats, books]) => {
        setCategories(Array.isArray(cats) ? cats : (cats?.content || cats?.data || []));
        setNewReleases(Array.isArray(books) ? books : (books?.content || books?.data || []));
      })
      .catch((err) => {
        console.error('Không thể tải dữ liệu trang chủ:', err);
      });
  }, []);
  const blogPosts = [];

  return (
    <div style={{ paddingBottom: '40px' }}>
      {/* 1. KHU VỰC ĐẦU TRANG (Danh mục sách + Banner chính) */}
      <section style={{ paddingTop: '24px', paddingBottom: '24px' }}>
        <div className="container" style={{
          display: 'grid',
          gridTemplateColumns: '260px 1fr',
          gap: '24px',
          alignItems: 'stretch',
        }}>
          {/* Danh mục sách */}
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: 'var(--radius-md)',
            border: '1px solid #e2e8f0',
            overflow: 'hidden',
            boxShadow: 'var(--shadow-sm)',
            display: 'flex',
            flexDirection: 'column',
          }}>
            <div style={{
              padding: '14px 18px',
              backgroundColor: '#f8fafc',
              borderBottom: '1px solid #e2e8f0',
              fontWeight: 700,
              fontSize: '0.9375rem',
              color: 'var(--primary)',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}>
              <BookOpen size={18} />
              <span>Danh mục sách</span>
            </div>
            {categories.length === 0 ? (
              <div style={{ padding: '20px 18px', fontSize: '0.8125rem', color: 'var(--text-muted)', flex: 1 }}>
                Chưa có danh mục nào.
              </div>
            ) : (
              <ul style={{ listStyle: 'none' }}>
                {categories.map((cat) => (
                  <li key={cat.id}>
                    <Link
                      to={`/books?categoryId=${cat.id}`}
                      style={{
                        display: 'block',
                        padding: '11px 18px',
                        fontSize: '0.875rem',
                        color: 'var(--text-main)',
                        borderBottom: '1px solid #f8fafc',
                      }}
                    >
                      {cat.name}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Banner chính */}
          <div style={{
            borderRadius: 'var(--radius-lg)',
            overflow: 'hidden',
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            minHeight: '360px',
            background: 'linear-gradient(135deg, #eaddcf 0%, #f4eee6 50%, #dfd3c3 100%)',
            boxShadow: 'var(--shadow-sm)',
            padding: '40px 48px',
          }}>
            <div style={{ maxWidth: '480px', zIndex: 2 }}>
              <div style={{
                fontSize: '0.8125rem',
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                fontWeight: 800,
                color: 'var(--primary)',
                marginBottom: '12px',
              }}>
                ĐỌC SÁCH • MỞ TRI THỨC • PHÁT TRIỂN
              </div>

              <h1 className="font-serif" style={{
                fontSize: '2.25rem',
                lineHeight: 1.2,
                color: '#1a1a1a',
                fontWeight: 700,
                marginBottom: '16px',
              }}>
                Những cuốn sách hay cho hành trình của bạn
              </h1>

              <p style={{
                fontSize: '0.9375rem',
                color: '#4b5563',
                marginBottom: '28px',
                lineHeight: 1.6,
              }}>
                Khám phá thế giới tri thức mới, những ý tưởng khai phóng và những đầu sách đồng hành cùng bạn mỗi ngày.
              </p>

              <Link to="/books" className="btn-accent" style={{ fontSize: '0.9375rem', padding: '12px 28px' }}>
                <span>Khám phá sách ngay</span>
                <ArrowRight size={18} />
              </Link>
            </div>

            <div style={{
              position: 'absolute',
              right: '24px',
              top: '50%',
              transform: 'translateY(-50%)',
              width: '340px',
              height: '260px',
              borderRadius: '16px',
              overflow: 'hidden',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.15)',
            }}>
              <img
                src="https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=700&q=80"
                alt="Không gian sách"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. THANH GIÁ TRỊ DỊCH VỤ */}
      <section style={{ padding: '12px 0 24px 0' }}>
        <div className="container">
          <div style={{
            backgroundColor: '#eaf4f0',
            borderRadius: 'var(--radius-md)',
            padding: '20px 28px',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '20px',
            border: '1px solid #d1e7dd',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <Truck size={28} color="var(--primary)" />
              <div>
                <h4 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--primary-dark)' }}>Giao hàng toàn quốc</h4>
                <p style={{ fontSize: '0.75rem', color: '#4b5563' }}>Đóng gói cẩn thận, giao tận nơi</p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <ShieldCheck size={28} color="var(--primary)" />
              <div>
                <h4 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--primary-dark)' }}>Thanh toán an toàn</h4>
                <p style={{ fontSize: '0.75rem', color: '#4b5563' }}>Minh bạch và bảo mật thông tin</p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <Headphones size={28} color="var(--primary)" />
              <div>
                <h4 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--primary-dark)' }}>Hỗ trợ tận tâm</h4>
                <p style={{ fontSize: '0.75rem', color: '#4b5563' }}>Giải đáp nhanh chóng mọi thắc mắc</p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <PackageSearch size={28} color="var(--primary)" />
              <div>
                <h4 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--primary-dark)' }}>Tra cứu dễ dàng</h4>
                <p style={{ fontSize: '0.75rem', color: '#4b5563' }}>Theo dõi trạng thái đơn mọi lúc</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. SÁCH MỚI CẬP NHẬT */}
      <section style={{ padding: '28px 0' }}>
        <div className="container">
          <div style={{
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            marginBottom: '20px',
          }}>
            <div>
              <h2 className="section-title">Sách mới cập nhật</h2>
              <p className="section-subtitle">Những đầu sách mới nhất tại Spring Book.</p>
            </div>
            <Link
              to="/books"
              style={{
                fontSize: '0.875rem',
                fontWeight: 600,
                color: 'var(--primary)',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              <span>Xem tất cả</span>
              <ArrowRight size={15} />
            </Link>
          </div>

          {newReleases.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', padding: '16px 0' }}>
              Chưa có sách nào được hiển thị.
            </p>
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))',
              gap: '18px',
            }}>
              {newReleases.map((book) => (
                <Link key={book.id} to={`/books/${book.id}`}>
                  <ProductCard
                    title={book.title}
                    author={book.authorName || book.author}
                    price={`${Number(book.price).toLocaleString('vi-VN')} đ`}
                    image={book.coverUrl || book.images?.[0]}
                    rating={book.averageRating}
                    reviewCount={book.ratingCount}
                    isNew={book.isNew}
                  />
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. BÀI VIẾT & GÓC ĐỌC SÁCH */}
      <section style={{ padding: '28px 0 16px 0' }}>
        <div className="container">
          <div style={{
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            marginBottom: '20px',
          }}>
            <div>
              <h2 className="section-title">Bài viết & Góc đọc sách</h2>
              <p className="section-subtitle">Chia sẻ, giới thiệu sách và cảm nhận đọc sách.</p>
            </div>
            <Link
              to="/blog"
              style={{
                fontSize: '0.875rem',
                fontWeight: 600,
                color: 'var(--primary)',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              <span>Xem tất cả bài viết</span>
              <ArrowRight size={15} />
            </Link>
          </div>

          {blogPosts.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', padding: '16px 0' }}>
              Chưa có bài viết nào.
            </p>
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '24px',
            }}>
              {blogPosts.map((post) => (
                <div
                  key={post.id}
                  style={{
                    backgroundColor: '#ffffff',
                    borderRadius: 'var(--radius-md)',
                    overflow: 'hidden',
                    border: '1px solid #f1f5f9',
                    boxShadow: 'var(--shadow-sm)',
                  }}
                >
                  <div style={{ height: '180px', overflow: 'hidden' }}>
                    <img
                      src={post.image}
                      alt={post.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </div>
                  <div style={{ padding: '16px' }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontSize: '0.75rem',
                      color: 'var(--text-muted)',
                      marginBottom: '8px',
                    }}>
                      <Calendar size={13} />
                      <span>{post.date}</span>
                    </div>
                    <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '10px', color: 'var(--text-main)' }}>
                      {post.title}
                    </h4>
                    <Link
                      to={`/blog/${post.id}`}
                      style={{
                        fontSize: '0.8125rem',
                        fontWeight: 600,
                        color: 'var(--primary)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                      }}
                    >
                      <span>Đọc tiếp</span>
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
