import { Link, useParams } from 'react-router-dom';
import { FileText } from 'lucide-react';

export default function BlogPage() {
  const { postId } = useParams();
  const posts = [];

  return (
    <div className="container" style={{ paddingTop: 28, paddingBottom: 48 }}>
      <h1 className="section-title" style={{ marginBottom: 4 }}>
        {postId ? `Chi tiết bài viết #${postId}` : 'Bài viết & Góc đọc sách'}
      </h1>
      <p className="section-subtitle" style={{ marginBottom: 24 }}>
        Bài viết được xuất bản bởi đội ngũ biên tập Spring Book.
      </p>

      {posts.length === 0 ? (
        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: '56px 24px', textAlign: 'center' }}>
          <FileText size={40} color="#94a3b8" style={{ margin: '0 auto 12px' }} />
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: 16 }}>
            Chưa có bài viết nào được xuất bản.
          </p>
          <Link to="/" className="btn-outline">Quay về trang chủ</Link>
        </div>
      ) : null}
    </div>
  );
}
