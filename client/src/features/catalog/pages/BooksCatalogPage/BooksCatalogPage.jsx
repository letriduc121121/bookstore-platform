import { useEffect, useState } from 'react';
import { Link, useSearchParams, useParams, useNavigate } from 'react-router-dom';
import { Search, SlidersHorizontal, BookOpen, ChevronLeft, ChevronRight } from 'lucide-react';
import ProductCard from '../../components/ProductCard';
import { getStoreBooks, getStoreCategories } from '../../api/catalog';
import { useAddToCart } from '../../../cart/hooks/useAddToCart';
import { PageContainer } from '../../../../shared/components/ui/Ui';

export default function BooksCatalogPage() {
  const { addItem } = useAddToCart();
  const [searchParams, setSearchParams] = useSearchParams();
  const { slug } = useParams();
  const navigate = useNavigate();

  const keyword = searchParams.get('keyword') || '';
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [minRating, setMinRating] = useState('');
  const [inStock, setInStock] = useState(false);
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(0);

  const [categories, setCategories] = useState([]);
  const [books, setBooks] = useState([]); const [totalElements, setTotalElements] = useState(0); const [totalPages, setTotalPages] = useState(0);
  useEffect(() => { getStoreCategories().then(setCategories).catch(() => {}); }, []);
  const selectedCategoryId = slug
    ? String(categories.find((item) => item.slug === slug)?.id ?? '')
    : (searchParams.get('categoryId') || '');
  const updateKeyword = (value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set('keyword', value);
    else next.delete('keyword');
    setSearchParams(next, { replace: true });
    setPage(0);
  };
  const updateCategory = (value) => {
    const next = new URLSearchParams();
    if (keyword) next.set('keyword', keyword);
    if (value) next.set('categoryId', value);
    navigate(`/books${next.size ? `?${next}` : ''}`);
    setPage(0);
  };
  useEffect(() => {
    let active = true;
    getStoreBooks({ keyword, categoryId: selectedCategoryId, inStock, minPrice, maxPrice, minRating, sort, page, size: 10 })
      .then((result) => {
        if (active) {
          const list = result.content || result.data || (Array.isArray(result) ? result : []);
          setBooks(list);
          setTotalElements(result.totalElements ?? list.length);
          setTotalPages(result.totalPages || 1);
        }
      })
      .catch(() => { if (active) { setBooks([]); setTotalElements(0); setTotalPages(0); } });
    return () => { active = false; };
  }, [keyword, selectedCategoryId, inStock, minPrice, maxPrice, minRating, sort, page]);

  const pageTitle = slug
    ? `Danh mục: ${slug.replace(/-/g, ' ')}`
    : 'Danh mục Sách & Tìm kiếm';

  const handleReset = () => {
    navigate('/books');
    setMinPrice('');
    setMaxPrice('');
    setMinRating('');
    setInStock(false);
    setSort('newest');
    setPage(0);
  };

  return (
    <PageContainer>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
        <div>
          <h1 className="section-title" style={{ textTransform: 'capitalize' }}>{pageTitle}</h1>
          <p className="section-subtitle">Tìm kiếm, lọc theo danh mục, tác giả, khoảng giá, đánh giá và tình trạng tồn kho.</p>
        </div>
        <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', fontWeight: 600 }}>
          Tổng số: {totalElements} đầu sách
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '270px 1fr', gap: 24, alignItems: 'start' }}>
        {/* Filter Sidebar (US03) */}
        <aside style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: '0.9375rem', color: 'var(--primary)' }}>
              <SlidersHorizontal size={16} /> Bộ lọc tìm kiếm
            </span>
            <button type="button" onClick={handleReset} style={{ fontSize: '0.75rem', color: '#dc2626', fontWeight: 600 }}>
              Đặt lại
            </button>
          </div>

          <div style={{ display: 'grid', gap: 14 }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: 4 }}>Từ khóa</label>
              <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #cbd5e1', borderRadius: 6, padding: '7px 10px', background: '#f8fafc' }}>
                <Search size={14} color="#94a3b8" style={{ marginRight: 6 }} />
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => updateKeyword(e.target.value)}
                  placeholder="Tên sách, tác giả..."
                  style={{ border: 0, outline: 0, background: 'transparent', width: '100%', fontSize: '0.8125rem' }}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: 4 }}>Danh mục</label>
              <select
                value={selectedCategoryId}
                onChange={(e) => updateCategory(e.target.value)}
                style={{ width: '100%', padding: '8px 10px', border: '1px solid #cbd5e1', borderRadius: 6, fontSize: '0.8125rem' }}
              >
                <option value="">Tất cả danh mục</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: 4 }}>Tác giả</label>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Nhập tên tác giả trong ô từ khóa phía trên.</p>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: 4 }}>Khoảng giá (VND)</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <input
                  type="number"
                  min="0"
                  placeholder="Từ"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  style={{ width: '100%', padding: '7px 8px', border: '1px solid #cbd5e1', borderRadius: 6, fontSize: '0.8125rem' }}
                />
                <input
                  type="number"
                  min="0"
                  placeholder="Đến"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  style={{ width: '100%', padding: '7px 8px', border: '1px solid #cbd5e1', borderRadius: 6, fontSize: '0.8125rem' }}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: 4 }}>Đánh giá tối thiểu</label>
              <select
                value={minRating}
                onChange={(e) => setMinRating(e.target.value)}
                style={{ width: '100%', padding: '8px 10px', border: '1px solid #cbd5e1', borderRadius: 6, fontSize: '0.8125rem' }}
              >
                <option value="">Tất cả</option>
                <option value="4">Từ 4 sao trở lên</option>
                <option value="3">Từ 3 sao trở lên</option>
                <option value="2">Từ 2 sao trở lên</option>
              </select>
            </div>

            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.8125rem', fontWeight: 600 }}>
              <input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} />
              Chỉ hiển thị sách còn hàng
            </label>
          </div>
        </aside>

        {/* Main Content */}
        <div>
          <div style={{
            background: '#fff',
            border: '1px solid #e2e8f0',
            borderRadius: 10,
            padding: '12px 16px',
            marginBottom: 20,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
          }}>
            <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
              Trang {page + 1} / {Math.max(totalPages, 1)}
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <label htmlFor="catalog-sort" style={{ fontSize: '0.8125rem', fontWeight: 600 }}>Sắp xếp:</label>
              <select
                id="catalog-sort"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                style={{ padding: '6px 10px', border: '1px solid #cbd5e1', borderRadius: 6, fontSize: '0.8125rem' }}
              >
                <option value="newest">Mới nhất</option>
                <option value="price_asc">Giá tăng dần</option>
                <option value="price_desc">Giá giảm dần</option>
                <option value="rating_desc">Đánh giá cao nhất</option>
              </select>
            </div>
          </div>

          {books.length === 0 ? (
            <div style={{
              background: '#fff',
              border: '1px solid #e2e8f0',
              borderRadius: 12,
              padding: '56px 24px',
              textAlign: 'center',
            }}>
              <BookOpen size={40} color="#94a3b8" style={{ margin: '0 auto 12px' }} />
              <h3 style={{ fontSize: '1.0625rem', fontWeight: 700, marginBottom: 6 }}>Chưa có dữ liệu sách</h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: 16 }}>
                Hiện chưa có sách nào phù hợp để hiển thị.
              </p>
              <Link to="/" className="btn-outline">Quay về trang chủ</Link>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: 18 }}>
              {books.map((book) => (
                <Link key={book.id} to={`/books/${book.id}`}>
                  <ProductCard
                    title={book.title}
                    author={book.authorName || book.author}
                    price={`${Number(book.price).toLocaleString('vi-VN')} đ`}
                    rating={book.averageRating}
                    reviewCount={book.ratingCount}
                    image={book.coverUrl || book.images?.[0]}
                  />
                </Link>
              ))}
            </div>
          )}

          {/* Pagination */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 24 }}>
            <button
              type="button"
              disabled={page === 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              className="btn-outline"
              style={{ opacity: page === 0 ? 0.5 : 1 }}
            >
              <ChevronLeft size={16} /> Trước
            </button>
            <button
              type="button"
              disabled={page + 1 >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="btn-outline"
              style={{ opacity: page + 1 >= totalPages ? 0.5 : 1 }}
            >
              Sau <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </PageContainer>
  );
}
