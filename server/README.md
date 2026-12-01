# Spring Book backend

Spring Boot / Java 21, chia theo module: auth, user, catalog, cart, order, payment, media, common.
Mỗi tính năng có controller, service (interface + implementation), model/repository và DTO.
Response dùng success/message/data; phân trang nằm trong data.content/page/size/totalElements/totalPages/last.

## Chạy và nâng cấp database

- Database hiện tại: book_v2, đã được tạo lại với 13 bảng theo database/schema.sql.
- Tạo database mới: chỉ chạy database/schema.sql; không chạy thêm các file 01–04.
- schema.sql dành cho database chưa tồn tại và không tự DROP bảng/database.
- Các file 01_schema_current.sql, 02_seed.sql, 03_schema_clean.sql và 04_restore_feature_schema.sql là các phiên bản cũ, không áp dụng vào schema hiện tại.
- Toàn bộ dữ liệu cũ đã được sao lưu trước khi tạo lại bảng; database mới chưa có dữ liệu mẫu.
- Hibernate dùng ddl-auto: validate; application không tự tạo/xóa bảng.

Các biến môi trường:

| Biến | Ý nghĩa |
| --- | --- |
| DB_URL | Mặc định jdbc:mysql://localhost:3306/book_v2?connectionTimeZone=UTC |
| DB_USERNAME, DB_PASSWORD | Tài khoản MySQL |
| JWT_SECRET | Khóa ngẫu nhiên ít nhất 32 byte, mã hóa Base64 |
| GOOGLE_CLIENT_ID | Web client ID của ứng dụng Google |
| CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET | Cấu hình upload Cloudinary |
| CORS_ALLOWED_ORIGINS | Mặc định http://localhost:5173 |

Chạy từ thư mục server:

```powershell
$env:DB_USERNAME = 'root'
$env:DB_PASSWORD = '<mysql-password>'
$keyBytes = [byte[]]::new(32)
$randomGenerator = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$randomGenerator.GetBytes($keyBytes)
$randomGenerator.Dispose()
$env:JWT_SECRET = [Convert]::ToBase64String($keyBytes)
.\mvnw.cmd spring-boot:run
```

Giữ JWT_SECRET ổn định giữa các lần chạy. Google/Cloudinary chưa cấu hình sẽ trả 503 khi gọi chức năng tương ứng.
Không có khóa dịch vụ hardcode trong source. File database/seed.sql cung cấp tài khoản demo để dùng local.

## Vai trò và quyền

| Vai trò | Quyền |
| --- | --- |
| Guest | Xem catalog, đăng ký, đăng nhập thường/Google |
| CUSTOMER | Hồ sơ, đổi mật khẩu, upload ảnh, các luồng mua hàng hiện có |
| STAFF | Hồ sơ/đổi mật khẩu/upload; quản lý catalog hoặc đơn theo quyền được admin cấp |
| ADMIN | Các chức năng customer cho tài khoản của mình; toàn bộ quyền catalog/đơn; CRUD staff/customer và cấp quyền |

Hai quyền nhân viên đang có nghiệp vụ: CATALOG_MANAGE và ORDER_MANAGE.
Lưu trong staff_permissions, không dùng JSON. Tạo STAFF mặc định không có quyền nếu không truyền permissions.
Admin cấp/thu hồi qua PUT /admin/staff/{id}/permissions; gửi [] để thu hồi hết. Hiệu lực ngay từ request tiếp theo.
Admin không tự chuyển role qua body; route /admin/staff luôn quản lý STAFF, /admin/customers luôn quản lý CUSTOMER.

Tạo admin đầu tiên ở môi trường local: đăng ký một tài khoản, rồi đổi role bằng SQL:

```sql
UPDATE book_v2.users SET role = 'ADMIN' WHERE email = 'admin@example.com';
```

Sau đó đăng nhập admin để dùng API tạo nhân viên và cấp quyền.
Database mới chưa có STAFF; admin tạo tài khoản và cấp quyền qua API.

## Đăng nhập, Google và logout

| Method | API (sau /api/v1) | Body |
| --- | --- | --- |
| POST | /auth/register | fullName, email, password; luôn tạo CUSTOMER |
| POST | /auth/login | email, password; username/identifier là alias của email |
| POST | /auth/google | idToken lấy từ Google Identity Services |
| POST | /auth/logout | Không có body; gửi Bearer token cần đăng xuất |

Login/register/google trả accessToken, tokenType, expiresIn và user.
Google dùng thư viện Nimbus/Spring kiểm tra chữ ký RS256, issuer, audience, hạn dùng và email_verified.
Định danh tài khoản Google bằng sub. Nếu email đã thuộc tài khoản mật khẩu, trả 409 và yêu cầu đăng nhập mật khẩu; không tự liên kết.
Tài khoản Google mới là CUSTOMER. Có thể đặt mật khẩu qua /users/me/password khi đang đăng nhập Google và chưa có mật khẩu.
Tham khảo xác minh ID token: https://developers.google.com/identity/gsi/web/guides/verify-google-id-token

JWT có jti trỏ tới login_sessions. Mỗi request kiểm tra phiên, trạng thái tài khoản và quyền hiện tại.
Không có token_version; không dùng HTTP session/cookie đăng nhập.
Logout xóa đúng phiên đang gọi, các phiên khác vẫn hoạt động.
Đổi/reset mật khẩu, khóa hoặc xóa tài khoản thu hồi toàn bộ phiên của tài khoản đó.
Phiên được lưu DB nên logout vẫn có hiệu lực sau restart; job dọn phiên hết hạn chạy mỗi giờ.
Token cũ từ trước migration phải đăng nhập lại.

## Hồ sơ và quản lý tài khoản

| Method | API | Quyền / dữ liệu |
| --- | --- | --- |
| GET | /users/me | Mọi tài khoản đăng nhập |
| PUT | /users/me | fullName, phone, address |
| PUT | /users/me/password | currentPassword, newPassword |
| GET, POST | /admin/staff | ADMIN; danh sách/tạo staff |
| GET, PUT, DELETE | /admin/staff/{id} | ADMIN; xem/sửa/xóa mềm |
| PUT | /admin/staff/{id}/permissions | ADMIN; permissions |
| GET, POST | /admin/customers | ADMIN; danh sách/tạo customer |
| GET, PUT, DELETE | /admin/customers/{id} | ADMIN; xem/sửa/xóa mềm |

Danh sách tài khoản hỗ trợ keyword, page, size.
AccountRequest dùng chung cho tạo/sửa:
fullName, email, phone, address, active, password (bắt buộc khi tạo, bỏ qua khi sửa nếu không muốn reset), permissions (chỉ STAFF).
Không nhận role để nâng quyền từ body. CUSTOMER không được gán quyền staff.
Xóa tài khoản là xóa mềm: không đăng nhập được, không xuất hiện trong danh sách quản trị, vẫn giữ đơn hàng và email đã sử dụng.
Đổi mật khẩu phải đúng currentPassword nếu đã có mật khẩu. Sau thành công cần đăng nhập lại.
Thông tin phản hồi không chứa passwordHash, Google token hoặc khóa dịch vụ.

## Catalog

GET /books, GET /books/{id}, GET /categories công khai.
POST/PUT/DELETE /books và /categories yêu cầu ADMIN hoặc CATALOG_MANAGE.
PUT/DELETE dùng /books/{id} hoặc /categories/{id}.

BookRequest dùng chung cho tạo/sửa:

```json
{
  "sku": "BK-CLEAN-CODE",
  "title": "Clean Code",
  "authorName": "Robert Martin",
  "description": "Programming",
  "price": 86000,
  "oldPrice": 100000,
  "stock": 10,
  "coverUrl": "https://example.com/cover.jpg",
  "categoryId": 1,
  "publisherName": "Publisher",
  "publishedYear": 2025,
  "pageCount": 300,
  "language": "vi",
  "images": ["https://example.com/cover.jpg"],
  "extraCategoryIds": [2]
}
```

sku, title, authorName, price, stock, categoryId, language là bắt buộc.
BookResponse dùng chung, trả thêm averageRating/ratingCount và extraCategories.
Rating là số liệu đọc từ DB, không cho sửa qua BookRequest; chưa bổ sung API viết đánh giá trong lượt này.
Giá dùng BigDecimal, tối đa 2 số lẻ. images giữ thứ tự; sách có một danh mục chính và các danh mục bổ sung.
Tác giả chỉ dùng authorName, lưu trong books.author_name (tối đa 200 ký tự). Nếu nhiều người, nhập chung một chuỗi, ví dụ "Nguyễn Văn A, Trần Văn B".
Nhà xuất bản là publisherName, không cần thêm module quản lý NXB riêng.

GET /books hỗ trợ:
- keyword: tìm tên sách hoặc nội dung authorName.
- categoryId: lọc cả danh mục chính và bổ sung chưa xóa.
- minPrice, maxPrice; minRating (0–5).
- inStock=true: còn hàng; false: hết hàng; bỏ qua: tất cả.
- sort=newest (mặc định), price_asc, price_desc, rating_asc, rating_desc.
- page từ 0; size từ 1 đến 100.

Xóa sách là ngừng bán bằng `active = false`, giữ nguyên bản ghi để bảo toàn tham chiếu đơn hàng, giỏ hàng và lịch sử kho.
Xóa danh mục là cập nhật deleted_at, không xóa bản ghi hoặc sách bên trong.
Danh mục đã xóa không xuất hiện trong GET /categories, không dùng được khi thêm/sửa sách.
Sách đã gán danh mục đó vẫn giữ dữ liệu lịch sử; sửa sách cần chọn lại danh mục đang hoạt động.
Tên danh mục và SKU vẫn dành riêng cho bản ghi đã xóa để tránh nhập nhằng.

## Upload Cloudinary

POST /api/v1/media/upload, Authorization Bearer token, multipart/form-data với field file.
CUSTOMER, STAFF, ADMIN đều được upload.
Nhận JPEG, PNG, WebP tối đa 5 MB; kiểm tra MIME và chữ ký đầu file trước khi gửi Cloudinary.
Backend cố định resource_type=image và thư mục theo user, không nhận tùy chọn upload tùy ý từ client.
Response gồm url, publicId, contentType, size. Dùng url trong coverUrl/images của sách.
Không tự sửa thông tin sách khi upload.

## Giỏ hàng, đơn hàng, thanh toán hiện có

Lượt bổ sung này không mở rộng nghiệp vụ giỏ hàng. Chỉ cho ADMIN truy cập như CUSTOMER theo yêu cầu quyền mới.
Giỏ vẫn dùng GET /cart, POST /cart/items, PUT/DELETE /cart/items/{itemId}, DELETE /cart.
Thêm cộng dồn, sửa đặt số lượng cuối cùng; tối đa 999 cuốn mỗi sách; giỏ không giữ hàng.

POST /orders nhận receiverName, phoneNumber, shippingAddress, note.
Bỏ items để checkout giỏ; truyền items [{bookId, quantity}] để mua trực tiếp.
Checkout kiểm tra/trừ kho, snapshot tên/giá và xóa dòng giỏ trong một transaction.
GET /orders, /orders/{id}, /orders/{id}/tracking dùng dữ liệu của chính chủ.
PUT /orders/{id}/cancel cho chủ đơn hủy PENDING và hoàn kho đúng một lần.
ADMIN/ORDER_MANAGE xem toàn bộ đơn ở GET /staff/orders và đổi trạng thái qua PUT /orders/{id}/status.

POST /payments/mock nhận orderId, paymentMethod=MOCK_BANKING và status=SUCCESS hoặc FAILED.
SUCCESS chuyển PENDING -> PAID; STAFF có ORDER_MANAGE hoặc ADMIN chuyển PAID -> SHIPPING -> DELIVERED.
FAILED giữ PENDING. Có thể hủy PENDING; không thanh toán lặp đơn đã PAID/hủy.
Thanh toán chỉ là mô phỏng. Tracking là API đọc; chưa có thông báo realtime.

## Kiểm thử và request mẫu

Chạy .\mvnw.cmd clean test. Test dùng H2 độc lập; kiểm tra role/quyền, ownership, logout/password,
Google login, CRUD tài khoản, bộ lọc sách, xóa mềm và luồng đơn hiện có.
Google token được kiểm tra thêm bằng chữ ký RSA cục bộ; Cloudinary upload được mock, không gửi ảnh thật.
Chưa kiểm chứng live Google/Cloudinary. Schema mới đã được tạo trên MySQL local trong database book_v2.

requests/core.http: luồng mua hàng hiện có.
requests/account-catalog.http: API mới về tài khoản, Google/logout, quyền staff, catalog và upload.
Frontend/collection Postman cũ cần cập nhật theo contract này.

## Dữ liệu mẫu local

Chạy database/seed.sql sau schema.sql. Có admin@example.com, staff@example.com, customer@example.com; mật khẩu chung Password123. Staff được cấp CATALOG_MANAGE và ORDER_MANAGE. Seed thêm 5 danh mục, 10 sách, gồm sách còn/hết hàng và tên nhiều tác giả chung trong authorName. Không xóa hoặc ghi đè dữ liệu đã tồn tại; nếu email đã có, mật khẩu và role cũ được giữ. Chưa thực thi seed tự động.
