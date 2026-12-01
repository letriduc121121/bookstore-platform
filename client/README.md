# BookNest client

## Cấu trúc theo chức năng

`src/features/` gom page, API, context và component thuộc từng chức năng:

```text
src/
├── App.jsx                 # Khai báo route và ghép provider
├── features/
│   ├── auth/               # Đăng nhập, đăng ký, phân quyền
│   ├── account/            # Hồ sơ khách hàng
│   ├── catalog/            # Trang sách, danh mục, API sách
│   ├── cart/               # Giỏ hàng
│   ├── checkout/           # Thanh toán
│   ├── orders/             # Tra cứu đơn hàng
│   ├── blog/               # Bài viết
│   └── admin/              # Màn hình quản trị theo catalog, orders, inventory...
└── shared/                 # HTTP client, layout và component thực sự dùng chung
```

Khi thêm chức năng, đặt page và API trong cùng `features/<ten-chuc-nang>/`; chỉ chuyển component vào `shared/` khi nhiều chức năng thực sự dùng chung. Route vẫn khai báo tập trung trong `App.jsx`.

## Guest và Customer

Frontend đang gọi backend cho đăng ký, đăng nhập thường/Google, đăng xuất, hồ sơ/địa chỉ/đổi mật khẩu, danh sách và tìm kiếm sách, danh mục/tác giả, chi tiết sách và danh sách đánh giá. Ảnh từ `/uploads/...` được ghép với địa chỉ backend trước khi hiển thị.

Quên/đặt lại mật khẩu, gửi/chỉnh sửa đánh giá và các luồng đặt hàng chưa có API backend tương ứng; giao diện không báo thành công giả cho quên mật khẩu hoặc đánh giá. Giỏ hàng guest hiện lưu trong trình duyệt và chưa đồng bộ với server.

## Chạy local

Backend chạy ở `http://localhost:8080`, sau đó chạy frontend:

```powershell
npm install
npm run dev
```

Vite đọc cấu hình từ `.env`:

- `VITE_API_BASE_URL=http://localhost:8080/api/v1`
- `VITE_GOOGLE_CLIENT_ID=...apps.googleusercontent.com`

Google Cloud phải khai báo Authorized JavaScript origin là `http://localhost:5173`.
Luồng hiện tại dùng Google Identity Services ở frontend, gửi ID token đến
`POST /api/v1/auth/google`, rồi backend xác minh và cấp JWT của BookNest. Không đặt
Google Client Secret trong frontend hoặc commit secret vào mã nguồn.

## Phân quyền

Backend dùng các role `CUSTOMER`, `STAFF`, `ADMIN`. Nhân viên có thể được cấp các
permission `ORDER_MANAGE`, `WAREHOUSE_MANAGE`, `POST_MANAGE`, `REVIEW_MODERATE`.
Frontend chỉ dùng các quyền này để ẩn menu và chặn điều hướng; backend vẫn là nơi
quyết định quyền truy cập API.
