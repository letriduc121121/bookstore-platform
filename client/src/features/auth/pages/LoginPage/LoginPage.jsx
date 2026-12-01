import { useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, ShieldAlert } from 'lucide-react';
import GoogleLoginButton from '../../components/GoogleLoginButton';
import { ROLES, useAuth } from '../../context/AuthContext';

export default function LoginPage() {
  const { login, googleLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const registeredEmail = location.state?.registeredEmail;
  const passwordChanged = location.state?.passwordChanged;
  const [identifier, setIdentifier] = useState(registeredEmail || '');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  function finishLogin(user) {
    const canAccessDashboard = user.role === ROLES.ADMIN || user.role === ROLES.STAFF;
    const from = location.state?.from?.pathname;
    navigate(from?.startsWith('/dashboard') && canAccessDashboard
      ? from : (canAccessDashboard ? '/dashboard' : '/'), { replace: true });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting) return;
    setError('');
    setSubmitting(true);
    try {
      finishLogin(await login(identifier, password, rememberMe));
    } catch (cause) {
      setError(cause.message || 'Đăng nhập không thành công.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogleCredential(idToken) {
    if (submitting) return;
    setError('');
    setSubmitting(true);
    try {
      finishLogin(await googleLogin(idToken, rememberMe));
    } catch (cause) {
      setError(cause.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-card">
      <div className="auth-title">
        <h2>Chào mừng trở lại!</h2>
        <p>Đăng nhập vào hệ thống Spring Book</p>
      </div>

      {registeredEmail && (
        <p role="status" style={{ color: '#166534', marginBottom: 12 }}>
          Đăng ký thành công. Bạn có thể đăng nhập.
        </p>
      )}
      {passwordChanged && (
        <p role="status" style={{ color: '#166534', marginBottom: 12 }}>
          Đổi mật khẩu thành công. Vui lòng đăng nhập lại.
        </p>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="identifier">Email hoặc số điện thoại</label>
          <div className="input-wrap">
            <Mail size={16} className="input-icon" />
            <input
              id="identifier"
              autoComplete="username"
              value={identifier}
              onChange={(event) => setIdentifier(event.target.value)}
              placeholder="Nhập email hoặc số điện thoại"
              required
              maxLength={255}
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="password">Mật khẩu</label>
          <div className="input-wrap">
            <Lock size={16} className="input-icon" />
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="••••••••"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
              className="input-action-btn"
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        <div className="auth-row-between">
          <label>
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(event) => setRememberMe(event.target.checked)}
            />
            Ghi nhớ đăng nhập
          </label>
          <Link to="/forgot-password" style={{ color: 'var(--primary)', fontWeight: 500 }}>
            Quên mật khẩu?
          </Link>
        </div>

        {error && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 12px',
            backgroundColor: '#fef2f2',
            border: '1px solid #fecaca',
            borderRadius: '6px',
            color: '#b91c1c',
            fontSize: '0.8125rem',
            marginBottom: 14
          }}>
            <ShieldAlert size={16} />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="btn-primary"
          style={{ width: '100%', padding: '12px', fontWeight: 700 }}
        >
          {submitting ? 'Đang xác thực...' : 'Đăng nhập'}
        </button>
      </form>

      <div className="auth-divider">
        <span>HOẶC ĐĂNG NHẬP GOOGLE</span>
      </div>

      <GoogleLoginButton onCredential={handleGoogleCredential} disabled={submitting} />

      <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '0.8125rem', color: '#64748b' }}>
        Chưa có tài khoản?{' '}
        <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 600 }}>
          Tạo tài khoản
        </Link>
      </div>
    </div>
  );
}
