import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, KeyRound, CheckCircle2 } from 'lucide-react';
import * as authApi from '../../api/auth';

export default function ForgotPasswordPage() {
  const [step, setStep] = useState(1); // 1: email, 2: otp + new password, 3: done
  const [email, setEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setBusy(true);
    try {
      await authApi.forgotPassword(email.trim());
      setNotice('Nếu email tồn tại trong hệ thống, mã OTP 6 số đã được gửi tới email của bạn (hiệu lực 15 phút).');
      setStep(2);
    } catch (err) {
      setError(err.message || 'Không thể gửi yêu cầu đặt lại mật khẩu.');
    } finally {
      setBusy(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    if (newPassword !== confirmPassword) {
      setError('Mật khẩu nhập lại không khớp.');
      return;
    }
    setBusy(true);
    try {
      await authApi.resetPassword({
        email: email.trim(),
        otpCode: otpCode.trim(),
        newPassword,
      });
      setStep(3);
    } catch (err) {
      setError(err.message || 'Đặt lại mật khẩu không thành công.');
    } finally {
      setBusy(false);
    }
  };

  if (step === 3) {
    return (
      <div style={{ width: '100%', maxWidth: 440, background: '#fff', borderRadius: 12, padding: 32, textAlign: 'center' }}>
        <CheckCircle2 size={44} color="#059669" style={{ margin: '0 auto 12px' }} />
        <h1 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: 8 }}>Đặt lại mật khẩu thành công!</h1>
        <p style={{ color: '#475569', fontSize: '0.875rem', marginBottom: 20 }}>
          Bạn có thể dùng mật khẩu mới để đăng nhập vào SpringBook ngay bây giờ.
        </p>
        <Link to="/login" className="btn-primary" style={{ display: 'inline-block' }}>
          Đăng nhập ngay
        </Link>
      </div>
    );
  }

  return (
    <div style={{ width: '100%', maxWidth: 460, background: '#fff', borderRadius: 12, padding: 32 }}>
      <h1 style={{ fontSize: '1.375rem', fontWeight: 800, marginBottom: 6 }}>Quên mật khẩu</h1>
      <p style={{ color: '#64748b', fontSize: '0.875rem', marginBottom: 20 }}>
        {step === 1
          ? 'Nhập email tài khoản để nhận mã xác nhận OTP qua email.'
          : `Nhập mã OTP 6 số đã gửi tới ${email} và mật khẩu mới.`}
      </p>

      {error && (
        <div role="alert" style={{ padding: '10px 12px', background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', borderRadius: 8, marginBottom: 14, fontSize: '0.8125rem' }}>
          {error}
        </div>
      )}
      {notice && (
        <div role="status" style={{ padding: '10px 12px', background: '#f0fdf4', border: '1px solid #bbf7d0', color: '#166534', borderRadius: 8, marginBottom: 14, fontSize: '0.8125rem' }}>
          {notice}
        </div>
      )}

      {step === 1 ? (
        <form onSubmit={handleRequestOtp} style={{ display: 'grid', gap: 14 }}>
          <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 700 }}>
            Email tài khoản *
            <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #cbd5e1', borderRadius: 6, padding: '8px 12px', marginTop: 4 }}>
              <Mail size={16} color="#94a3b8" style={{ marginRight: 8 }} />
              <input
                type="email"
                required
                placeholder="email@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{ border: 'none', outline: 'none', width: '100%', fontSize: '0.875rem' }}
              />
            </div>
          </label>
          <button type="submit" disabled={busy} className="btn-primary" style={{ padding: '10px 16px' }}>
            {busy ? 'Đang gửi mã OTP...' : 'Gửi mã OTP qua Email'}
          </button>
          <div style={{ textAlign: 'center', fontSize: '0.8125rem' }}>
            <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>Quay lại đăng nhập</Link>
          </div>
        </form>
      ) : (
        <form onSubmit={handleResetPassword} style={{ display: 'grid', gap: 12 }}>
          <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 700 }}>
            Mã OTP (6 chữ số) *
            <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #cbd5e1', borderRadius: 6, padding: '8px 12px', marginTop: 4 }}>
              <KeyRound size={16} color="#94a3b8" style={{ marginRight: 8 }} />
              <input
                type="text"
                required
                maxLength={10}
                placeholder="VD: 123456"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                style={{ border: 'none', outline: 'none', width: '100%', fontSize: '0.875rem', letterSpacing: '0.1em', fontWeight: 700 }}
              />
            </div>
          </label>
          <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 700 }}>
            Mật khẩu mới * (≥ 8 ký tự, gồm chữ và số)
            <input
              type="password"
              required
              minLength={8}
              maxLength={72}
              placeholder="••••••••"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              style={{ width: '100%', padding: '9px 12px', border: '1px solid #cbd5e1', borderRadius: 6, marginTop: 4, fontSize: '0.875rem' }}
            />
          </label>
          <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 700 }}>
            Nhập lại mật khẩu mới *
            <input
              type="password"
              required
              minLength={8}
              maxLength={72}
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              style={{ width: '100%', padding: '9px 12px', border: '1px solid #cbd5e1', borderRadius: 6, marginTop: 4, fontSize: '0.875rem' }}
            />
          </label>
          <button type="submit" disabled={busy} className="btn-primary" style={{ padding: '10px 16px' }}>
            {busy ? 'Đang cập nhật...' : 'Xác nhận đặt lại mật khẩu'}
          </button>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8125rem', marginTop: 4 }}>
            <button type="button" onClick={() => setStep(1)} style={{ color: '#64748b', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
              Đổi email / Gửi lại OTP
            </button>
            <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>Đăng nhập</Link>
          </div>
        </form>
      )}
    </div>
  );
}
