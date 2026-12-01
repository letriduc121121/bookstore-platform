import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Info, X, XCircle } from 'lucide-react';

const FeedbackContext = createContext(null);
const tone = { success: { color: '#166534', background: '#f0fdf4', border: '#bbf7d0', icon: CheckCircle2 }, error: { color: '#991b1b', background: '#fef2f2', border: '#fecaca', icon: XCircle }, info: { color: '#1e40af', background: '#eff6ff', border: '#bfdbfe', icon: Info } };

export function FeedbackProvider({ children }) {
  const [toast, setToast] = useState(null); const [confirmation, setConfirmation] = useState(null);
  const notify = useCallback((type, message) => setToast({ id: Date.now(), type, message }), []);
  const confirm = useCallback((options = {}) => new Promise((resolve) => setConfirmation({ title: options.title || 'Xác nhận thao tác', message: options.message || 'Bạn có chắc muốn tiếp tục?', confirmText: options.confirmText || 'Xác nhận', danger: options.danger !== false, resolve })), []);
  useEffect(() => { if (!toast) return undefined; const timer = setTimeout(() => setToast(null), 3600); return () => clearTimeout(timer); }, [toast]);
  const closeConfirmation = (answer) => { confirmation?.resolve(answer); setConfirmation(null); };
  return <FeedbackContext.Provider value={{ notify, confirm }}>
    {children}
    {toast && <Toast toast={toast} onClose={() => setToast(null)} />}
    {confirmation && <div className="feedback-overlay"><div className="feedback-dialog" role="dialog" aria-modal="true"><div className="feedback-dialog-icon"><AlertCircle size={22} /></div><h3>{confirmation.title}</h3><p>{confirmation.message}</p><div className="feedback-dialog-actions"><button className="feedback-button secondary" onClick={() => closeConfirmation(false)}>Hủy</button><button className={`feedback-button ${confirmation.danger ? 'danger' : 'primary'}`} onClick={() => closeConfirmation(true)}>{confirmation.confirmText}</button></div></div></div>}
  </FeedbackContext.Provider>;
}

function Toast({ toast, onClose }) { const style = tone[toast.type] || tone.info; const Icon = style.icon; return <div className="feedback-toast" style={{ position: "fixed", bottom: 24, right: 24, zIndex: 9999, minWidth: 280, maxWidth: 380, display: "flex", alignItems: "center", gap: 10, padding: "12px 16px", borderRadius: 10, border: `1px solid ${style.border}`, boxShadow: "0 4px 16px rgba(0,0,0,0.12)", color: style.color, background: style.background, animation: "slideUp 0.25s ease" }} style={{ color: style.color, background: style.background, borderColor: style.border }} role="status"><Icon size={19} /><span>{toast.message}</span><button onClick={onClose} aria-label="Đóng thông báo"><X size={17} /></button></div>; }
export const useFeedback = () => useContext(FeedbackContext);
