import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';

/**
 * Bộ chọn số lượng dùng chung: hỗ trợ bấm +/- và nhập trực tiếp bất kỳ số lượng >= 1.
 */
export default function QuantityInput({
  value = 1,
  onChange,
  disabled = false,
  commitOnType = false,
  size = 'md',
  ariaLabel = 'Số lượng',
}) {
  const [draft, setDraft] = useState(null);

  const displayValue = draft !== null ? draft : String(Math.max(1, Number(value) || 1));
  const height = size === 'sm' ? 28 : size === 'lg' ? 44 : 34;
  const btnWidth = size === 'sm' ? 28 : size === 'lg' ? 38 : 34;
  const inputWidth = size === 'sm' ? 48 : size === 'lg' ? 68 : 56;
  const iconSize = size === 'sm' ? 12 : 14;

  const commit = (raw) => {
    const parsed = parseInt(String(raw), 10);
    const next = Number.isFinite(parsed) && parsed >= 1 ? parsed : 1;
    setDraft(null);
    if (next !== value) {
      onChange?.(next);
    }
  };

  const handleInputChange = (e) => {
    const raw = e.target.value;
    if (raw === '' || /^\d+$/.test(raw)) {
      setDraft(raw);
      if (commitOnType && raw !== '') {
        const parsed = parseInt(raw, 10);
        if (Number.isFinite(parsed) && parsed >= 1 && parsed !== value) {
          onChange?.(parsed);
        }
      }
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      commit(displayValue);
      e.currentTarget.blur();
    }
  };

  const currentNumber = Math.max(1, parseInt(displayValue, 10) || Number(value) || 1);

  return (
    <div
      className="qty-control"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        border: '1px solid #cbd5e1',
        borderRadius: size === 'sm' ? 6 : 8,
        overflow: 'hidden',
        background: '#fff',
        opacity: disabled ? 0.6 : 1,
      }}
    >
      <button
        type="button"
        aria-label="Giảm số lượng"
        disabled={disabled || currentNumber <= 1}
        onClick={() => commit(currentNumber - 1)}
        style={{
          width: btnWidth,
          height,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#f8fafc',
          color: '#374151',
          cursor: disabled || currentNumber <= 1 ? 'not-allowed' : 'pointer',
        }}
      >
        <Minus size={iconSize} />
      </button>

      <input
        type="text"
        inputMode="numeric"
        aria-label={ariaLabel}
        disabled={disabled}
        value={displayValue}
        onChange={handleInputChange}
        onBlur={() => commit(displayValue)}
        onKeyDown={handleKeyDown}
        style={{
          width: inputWidth,
          height,
          border: 0,
          outline: 'none',
          textAlign: 'center',
          fontWeight: 700,
          fontSize: size === 'sm' ? '0.875rem' : '0.95rem',
          color: '#0f172a',
          background: 'transparent',
          padding: '0 4px',
        }}
      />

      <button
        type="button"
        aria-label="Tăng số lượng"
        disabled={disabled}
        onClick={() => commit(currentNumber + 1)}
        style={{
          width: btnWidth,
          height,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#f8fafc',
          color: '#374151',
          cursor: disabled ? 'not-allowed' : 'pointer',
        }}
      >
        <Plus size={iconSize} />
      </button>
    </div>
  );
}
