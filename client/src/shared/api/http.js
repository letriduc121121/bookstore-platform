const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api/v1').replace(/\/$/, '');
const API_ORIGIN = import.meta.env.VITE_API_BASE_URL
  ? API_BASE_URL.replace(/\/api\/v1$/, '')
  : '';

const ERROR_MESSAGES = {
  EMAIL_EXISTS: 'Email này đã được sử dụng.',
  PHONE_EXISTS: 'Số điện thoại này đã được sử dụng.',
  ADDRESS_NOT_FOUND: 'Không tìm thấy địa chỉ.',
  INVALID_CURRENT_PASSWORD: 'Mật khẩu hiện tại không đúng.',
  FILE_TOO_LARGE: 'Tệp tải lên vượt quá dung lượng cho phép.',
  UNSUPPORTED_MEDIA_TYPE: 'Định dạng tệp không được hỗ trợ (chỉ nhận JPG hoặc PNG).',
  INVALID_CREDENTIALS: 'Email/số điện thoại hoặc mật khẩu không đúng.',
  INVALID_GOOGLE_TOKEN: 'Phiên đăng nhập Google không hợp lệ hoặc đã hết hạn.',
  UNAUTHORIZED: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
  FORBIDDEN: 'Bạn không có quyền thực hiện thao tác này.',
  ACCOUNT_LOCKED: 'Tài khoản của bạn đã bị khóa.',
  ACCOUNT_UNVERIFIED: 'Tài khoản chưa được xác thực.',
  ACCOUNT_LINK_REQUIRED: 'Email này đã đăng ký bằng mật khẩu, không thể tự động liên kết Google.',
  STATE_CONFLICT: 'Dữ liệu đã thay đổi hoặc bị trùng lặp. Vui lòng thử lại.',
  VALIDATION_ERROR: 'Thông tin nhập chưa hợp lệ. Vui lòng kiểm tra lại.',
};

export function resolveMediaUrl(url) {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `${API_ORIGIN}${url.startsWith('/') ? url : `/${url}`}`;
}

export async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: { Accept: 'application/json', ...options.headers },
    });
  } catch {
    throw new Error('Không thể kết nối máy chủ. Vui lòng thử lại.');
  }

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const fieldMessages = payload?.errors?.map(({ message }) => message).filter(Boolean).join(' · ');
    const mappedMessage = ERROR_MESSAGES[payload?.code];
    const error = new Error(
      fieldMessages || mappedMessage || payload?.message || 'Yêu cầu không thành công. Vui lòng thử lại.',
    );
    error.status = response.status;
    error.code = payload?.code;
    error.errors = payload?.errors;
    throw error;
  }

  if (!payload) {
    throw new Error('Phản hồi từ máy chủ không hợp lệ.');
  }

  // Mảng trực tiếp (ví dụ: GET /categories không bọc ApiResponse)
  if (Array.isArray(payload)) {
    return payload;
  }

  // ApiResponse bọc PageResponse: { success, data: { content, totalElements, ... } }
  if (typeof payload === 'object' && Object.hasOwn(payload, 'data')) {
    const inner = payload.data;
    // inner là PageResponse
    if (inner !== null && typeof inner === 'object' && ('totalElements' in inner || 'totalPages' in inner)) {
      return inner;
    }
    // inner là array
    if (Array.isArray(inner)) {
      return inner;
    }
    return inner;
  }

  // PageResponse không bọc ApiResponse (fallback)
  if (typeof payload === 'object' && ('totalElements' in payload || 'totalPages' in payload)) {
    return payload;
  }

  return payload;
}