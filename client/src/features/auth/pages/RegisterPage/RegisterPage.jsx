import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './RegisterPage.css';

const fields = [
  { name: 'fullName', label: 'Họ và tên', autoComplete: 'name', minLength: 2, maxLength: 100 },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email', maxLength: 255 },
  { name: 'phone', label: 'Số điện thoại (không bắt buộc)', type: 'tel', autoComplete: 'tel', pattern: '0[0-9]{9}' },
  { name: 'password', label: 'Mật khẩu', type: 'password', autoComplete: 'new-password', minLength: 8, maxLength: 72 },
  { name: 'confirmPassword', label: 'Nhập lại mật khẩu', type: 'password', autoComplete: 'new-password', minLength: 8, maxLength: 72 },
];

export default function RegisterPage() {
  const navigate = useNavigate();
  const { registerAccount } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const details = Object.fromEntries(new FormData(event.currentTarget));
    details.fullName = details.fullName.trim();
    details.email = details.email.trim();
    if (!details.phone) delete details.phone;

    setBusy(true);
    setError('');
    try {
      if (details.password !== details.confirmPassword) {
        throw new Error('Mật khẩu nhập lại chưa khớp.');
      }
      if (
        !/\p{L}/u.test(details.password) ||
        !/[0-9]/.test(details.password) ||
        new TextEncoder().encode(details.password).length > 72
      ) {
        throw new Error('Mật khẩu cần ít nhất 8 ký tự, có chữ và số, tối đa 72 byte.');
      }
      const { mergedAndSignedIn } = await registerAccount(details);
      if (mergedAndSignedIn) {
        navigate('/', { replace: true });
      } else {
        navigate('/login', { replace: true, state: { registeredEmail: details.email } });
      }
    } catch (err) {
      setError(err.errors?.map(({ message }) => message).join(' · ') || err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="register-card" aria-labelledby="register-title">
      <h1 id="register-title">Đăng ký tài khoản</h1>
      <form onSubmit={submit}>
        {fields.map(({ label, ...input }) => (
          <label key={input.name}>
            {label}
            <input {...input} required={input.name !== 'phone'} />
          </label>
        ))}
        <p className="register-hint">Mật khẩu có ít nhất 8 ký tự, gồm chữ và số.</p>
        <button className="btn-primary" disabled={busy}>
          {busy ? 'Đang đăng ký…' : 'Đăng ký'}
        </button>
      </form>
      {error && <p className="register-error" role="alert">{error}</p>}
      <p className="register-footer">
        Đã có tài khoản? <Link to="/login">Đăng nhập</Link>
      </p>
    </section>
  );
}
