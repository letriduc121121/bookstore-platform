-- Sample data for the SpringBook backend schema (schema.sql).
-- Run after schema.sql on an empty database.
-- Each of the 20 tables contains exactly 5 sample records.
-- Sample account password for all seeded users: Password@123
SET NAMES utf8mb4;

-- 1. users (5 records)
INSERT INTO users
    (id, full_name, email, password_hash, active, role, phone, loyalty_points,
     email_verified_at, must_change_password, created_at, updated_at)
VALUES
    (1, 'SpringBook Admin', 'admin@springbook.local', '$2a$10$atsVIBhJoWpxn2bgHdaof.XDXEG85JNwLMHirCEONpomtU.ipe3Xe', TRUE, 'ADMIN', '0900000001', 0, NOW(), FALSE, NOW(), NOW()),
    (2, 'Nhân viên kho', 'warehouse@springbook.local', '$2a$10$atsVIBhJoWpxn2bgHdaof.XDXEG85JNwLMHirCEONpomtU.ipe3Xe', TRUE, 'STAFF', '0900000002', 0, NOW(), FALSE, NOW(), NOW()),
    (3, 'Nhân viên hỗ trợ', 'staff@springbook.local', '$2a$10$atsVIBhJoWpxn2bgHdaof.XDXEG85JNwLMHirCEONpomtU.ipe3Xe', TRUE, 'STAFF', '0900000003', 0, NOW(), FALSE, NOW(), NOW()),
    (4, 'Nguyễn Văn An', 'customer1@springbook.local', '$2a$10$atsVIBhJoWpxn2bgHdaof.XDXEG85JNwLMHirCEONpomtU.ipe3Xe', TRUE, 'CUSTOMER', '0900000004', 120, NOW(), FALSE, NOW(), NOW()),
    (5, 'Trần Thị Bình', 'customer2@springbook.local', '$2a$10$atsVIBhJoWpxn2bgHdaof.XDXEG85JNwLMHirCEONpomtU.ipe3Xe', TRUE, 'CUSTOMER', '0900000005', 250, NOW(), FALSE, NOW(), NOW());

-- 2. staff_permissions (5 records)
INSERT INTO staff_permissions (user_id, permission) VALUES
    (2, 'WAREHOUSE_MANAGE'),
    (2, 'CATALOG_MANAGE'),
    (3, 'ORDER_MANAGE'),
    (3, 'CHAT_MANAGE'),
    (3, 'REVIEW_MODERATE');

-- 3. categories (5 records)
INSERT INTO categories (id, name, description, active, created_at, updated_at) VALUES
    (1, 'Văn học', 'Tiểu thuyết và tác phẩm văn học', TRUE, NOW(), NOW()),
    (2, 'Kinh tế', 'Kinh doanh, tài chính và quản trị', TRUE, NOW(), NOW()),
    (3, 'Công nghệ', 'Công nghệ thông tin và lập trình', TRUE, NOW(), NOW()),
    (4, 'Thiếu nhi', 'Sách và truyện dành cho thiếu nhi', TRUE, NOW(), NOW()),
    (5, 'Kỹ năng sống', 'Phát triển bản thân và kỹ năng', TRUE, NOW(), NOW());

-- 4. books (5 records)
INSERT INTO books
    (id, sku, isbn, slug, version, publisher_name, published_year, page_count, language,
     old_price, average_rating, rating_count, title, author_name, description, price,
     cover_url, active, created_at, updated_at)
VALUES
    (1, 'BK-001', '9786043440126', 'nha-gia-kim', 0, 'NXB Hội Nhà Văn', 2020, 200, 'vi', 145000, 4.50, 10, 'Nhà Giả Kim', 'Paulo Coelho', 'Tiểu thuyết về hành trình theo đuổi ước mơ.', 120000, '/images/book-1.jpg', TRUE, NOW(), NOW()),
    (2, 'BK-002', '9786047781234', 'tu-duy-nhanh-va-cham', 0, 'NXB Thế Giới', 2021, 350, 'vi', 215000, 4.20, 8, 'Tư Duy Nhanh Và Chậm', 'Daniel Kahneman', 'Khám phá cách con người suy nghĩ và ra quyết định.', 180000, '/images/book-2.jpg', TRUE, NOW(), NOW()),
    (3, 'BK-003', '9780132350884', 'clean-code', 0, 'Prentice Hall', 2019, 450, 'en', 290000, 4.80, 15, 'Clean Code', 'Robert C. Martin', 'A handbook of agile software craftsmanship.', 250000, '/images/book-3.jpg', TRUE, NOW(), NOW()),
    (4, 'BK-004', '9786041195678', 'cha-giau-cha-ngheo', 0, 'NXB Trẻ', 2022, 300, 'vi', 175000, 4.00, 7, 'Cha Giàu Cha Nghèo', 'Robert Kiyosaki', 'Kiến thức tài chính cá nhân cơ bản.', 150000, '/images/book-4.jpg', TRUE, NOW(), NOW()),
    (5, 'BK-005', '9786042254321', 'de-men-phieu-luu-ky', 0, 'NXB Kim Đồng', 2018, 180, 'vi', 110000, 4.60, 12, 'Dế Mèn Phiêu Lưu Ký', 'Tô Hoài', 'Tác phẩm văn học thiếu nhi Việt Nam.', 90000, '/images/book-5.jpg', TRUE, NOW(), NOW());

-- 5. book_images (5 records)
INSERT INTO book_images (book_id, position, url) VALUES
    (1, 0, '/images/book-1.jpg'),
    (2, 0, '/images/book-2.jpg'),
    (3, 0, '/images/book-3.jpg'),
    (4, 0, '/images/book-4.jpg'),
    (5, 0, '/images/book-5.jpg');

-- 6. book_categories (5 records)
INSERT INTO book_categories (book_id, category_id) VALUES
    (1, 1),
    (2, 5),
    (3, 3),
    (4, 2),
    (5, 4);

-- 7. user_addresses (5 records)
INSERT INTO user_addresses
    (id, user_id, recipient_name, phone, province_code, district_code, ward_code,
     address_line, is_default, created_at, updated_at)
VALUES
    (1, 4, 'Nguyễn Văn An', '0900000004', '01', '001', '00001', '12 Lý Thường Kiệt, Hoàn Kiếm, Hà Nội', TRUE, NOW(), NOW()),
    (2, 4, 'Nguyễn Văn An', '0900000004', '01', '002', '00002', '45 Kim Mã, Ba Đình, Hà Nội', FALSE, NOW(), NOW()),
    (3, 5, 'Trần Thị Bình', '0900000005', '79', '760', '00003', '88 Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh', TRUE, NOW(), NOW()),
    (4, 1, 'SpringBook Admin', '0900000001', '01', '001', '00004', '100 Tràng Tiền, Hoàn Kiếm, Hà Nội', TRUE, NOW(), NOW()),
    (5, 2, 'Nhân viên kho', '0900000002', '01', '005', '00005', '25 Cầu Giấy, Cầu Giấy, Hà Nội', TRUE, NOW(), NOW());

-- 8. carts (5 records)
INSERT INTO carts (id, user_id, created_at, updated_at) VALUES
    (1, 1, NOW(), NOW()),
    (2, 2, NOW(), NOW()),
    (3, 3, NOW(), NOW()),
    (4, 4, NOW(), NOW()),
    (5, 5, NOW(), NOW());

-- 9. cart_items (5 records)
INSERT INTO cart_items (id, cart_id, book_id, quantity) VALUES
    (1, 1, 1, 1),
    (2, 2, 2, 2),
    (3, 3, 3, 1),
    (4, 4, 4, 1),
    (5, 5, 5, 3);

-- 10. inventories (5 records)
INSERT INTO inventories (id, book_id, quantity, reserved_quantity, min_threshold, updated_at) VALUES
    (1, 1, 20, 1, 5, NOW()),
    (2, 2, 15, 2, 5, NOW()),
    (3, 3, 10, 1, 3, NOW()),
    (4, 4, 8, 0, 3, NOW()),
    (5, 5, 30, 0, 10, NOW());

-- 11. orders (5 records)
INSERT INTO orders
    (id, order_code, guest_code, contact_email, user_id, receiver_name, phone_number,
     shipping_address, note, status, total_amount, created_at, updated_at)
VALUES
    (1, 'ORD-00001', NULL, 'customer1@springbook.local', 4, 'Nguyễn Văn An', '0900000004', '12 Lý Thường Kiệt, Hoàn Kiếm, Hà Nội', 'Giao giờ hành chính', 'PENDING', 120000, NOW(), NOW()),
    (2, 'ORD-00002', NULL, 'customer2@springbook.local', 5, 'Trần Thị Bình', '0900000005', '88 Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh', 'Gói quà giúp mình', 'PAID', 360000, NOW(), NOW()),
    (3, 'ORD-00003', NULL, 'customer1@springbook.local', 4, 'Nguyễn Văn An', '0900000004', '12 Lý Thường Kiệt, Hoàn Kiếm, Hà Nội', NULL, 'CONFIRMED', 250000, NOW(), NOW()),
    (4, 'ORD-00004', NULL, 'customer2@springbook.local', 5, 'Trần Thị Bình', '0900000005', '88 Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh', 'Gọi trước khi giao', 'SHIPPING', 150000, NOW(), NOW()),
    (5, 'ORD-00005', NULL, 'customer1@springbook.local', 4, 'Nguyễn Văn An', '0900000004', '45 Kim Mã, Ba Đình, Hà Nội', 'Đổi địa chỉ nhận hàng', 'CANCELLED', 90000, NOW(), NOW());

-- 12. order_items (5 records)
INSERT INTO order_items
    (id, order_id, book_id, book_title, image_url, unit_price, quantity, line_total)
VALUES
    (1, 1, 1, 'Nhà Giả Kim', '/images/book-1.jpg', 120000, 1, 120000),
    (2, 2, 2, 'Tư Duy Nhanh Và Chậm', '/images/book-2.jpg', 180000, 2, 360000),
    (3, 3, 3, 'Clean Code', '/images/book-3.jpg', 250000, 1, 250000),
    (4, 4, 4, 'Cha Giàu Cha Nghèo', '/images/book-4.jpg', 150000, 1, 150000),
    (5, 5, 5, 'Dế Mèn Phiêu Lưu Ký', '/images/book-5.jpg', 90000, 1, 90000);

-- 13. order_status_history (5 records)
INSERT INTO order_status_history (id, order_id, status, changed_at) VALUES
    (1, 1, 'PENDING', NOW()),
    (2, 2, 'PAID', NOW()),
    (3, 3, 'CONFIRMED', NOW()),
    (4, 4, 'SHIPPING', NOW()),
    (5, 5, 'CANCELLED', NOW());

-- 14. payments (5 records)
INSERT INTO payments (id, order_id, payment_method, status, amount, created_at, updated_at) VALUES
    (1, 1, 'COD', 'PENDING', 120000, NOW(), NOW()),
    (2, 2, 'MOCK_BANKING', 'SUCCESS', 360000, NOW(), NOW()),
    (3, 3, 'COD', 'SUCCESS', 250000, NOW(), NOW()),
    (4, 4, 'BANK_TRANSFER', 'SUCCESS', 150000, NOW(), NOW()),
    (5, 5, 'COD', 'FAILED', 90000, NOW(), NOW());

-- 15. inventory_transactions (5 records)
INSERT INTO inventory_transactions
    (id, inventory_id, type, delta, qty_before, qty_after, reserved_delta,
     reference_id, note, created_by, created_at)
VALUES
    (1, 1, 'IMPORT', 20, 0, 20, 0, NULL, 'Nhập kho lô đầu tiên', 2, NOW()),
    (2, 2, 'IMPORT', 15, 0, 15, 0, NULL, 'Nhập kho lô đầu tiên', 2, NOW()),
    (3, 3, 'IMPORT', 10, 0, 10, 0, NULL, 'Nhập kho lô đầu tiên', 2, NOW()),
    (4, 4, 'IMPORT', 8, 0, 8, 0, NULL, 'Nhập kho lô đầu tiên', 2, NOW()),
    (5, 5, 'IMPORT', 30, 0, 30, 0, NULL, 'Nhập kho lô đầu tiên', 2, NOW());

-- 16. login_sessions (5 records)
INSERT INTO login_sessions (id, user_id, expires_at) VALUES
    ('00000000-0000-0000-0000-000000000001', 1, DATE_ADD(NOW(), INTERVAL 1 DAY)),
    ('00000000-0000-0000-0000-000000000002', 2, DATE_ADD(NOW(), INTERVAL 1 DAY)),
    ('00000000-0000-0000-0000-000000000003', 3, DATE_ADD(NOW(), INTERVAL 1 DAY)),
    ('00000000-0000-0000-0000-000000000004', 4, DATE_ADD(NOW(), INTERVAL 1 DAY)),
    ('00000000-0000-0000-0000-000000000005', 5, DATE_ADD(NOW(), INTERVAL 1 DAY));

-- 17. password_reset_tokens (5 records)
INSERT INTO password_reset_tokens (id, user_id, otp_code, expires_at, created_at) VALUES
    (1, 1, '100001', DATE_ADD(NOW(), INTERVAL 1 HOUR), NOW()),
    (2, 2, '100002', DATE_ADD(NOW(), INTERVAL 1 HOUR), NOW()),
    (3, 3, '100003', DATE_ADD(NOW(), INTERVAL 1 HOUR), NOW()),
    (4, 4, '100004', DATE_ADD(NOW(), INTERVAL 1 HOUR), NOW()),
    (5, 5, '100005', DATE_ADD(NOW(), INTERVAL 1 HOUR), NOW());

-- 18. chat_conversations (5 records)
INSERT INTO chat_conversations (id, customer_id, staff_id, status, version, created_at, updated_at) VALUES
    (1, 4, 3, 'OPEN', 0, NOW(), NOW()),
    (2, 5, 3, 'OPEN', 0, NOW(), NOW()),
    (3, 4, 3, 'CLOSED', 0, NOW(), NOW()),
    (4, 5, 3, 'OPEN', 0, NOW(), NOW()),
    (5, 4, 3, 'CLOSED', 0, NOW(), NOW());

-- 19. chat_messages (5 records)
INSERT INTO chat_messages
    (id, conversation_id, sender_id, client_message_id, content, is_read, created_at)
VALUES
    (1, 1, 4, 'msg-0001', 'Chào shop, mình cần kiểm tra trạng thái đơn hàng ORD-00001.', TRUE, NOW()),
    (2, 1, 3, 'msg-0002', 'Chào bạn, nhân viên đang kiểm tra đơn hàng ORD-00001 giúp bạn nhé.', TRUE, NOW()),
    (3, 2, 5, 'msg-0003', 'Cho mình hỏi đơn hàng ORD-00002 khi nào giao tới nơi ạ?', FALSE, NOW()),
    (4, 3, 4, 'msg-0004', 'Cảm ơn shop đã hỗ trợ xác nhận đơn hàng nhanh chóng.', TRUE, NOW()),
    (5, 4, 5, 'msg-0005', 'Mình muốn cập nhật ghi chú giao hàng cho đơn ORD-00004.', FALSE, NOW());

-- 20. email_messages (5 records)
INSERT INTO email_messages
    (id, user_id, order_id, order_code, recipient_email, event_type, subject,
     content_html, delivery_status, is_read, created_at)
VALUES
    (1, 4, 1, 'ORD-00001', 'customer1@springbook.local', 'ORDER_CREATED', 'Đặt hàng thành công ORD-00001', '<p>Đơn hàng ORD-00001 của bạn đã được tạo.</p>', 'SENT', FALSE, NOW()),
    (2, 5, 2, 'ORD-00002', 'customer2@springbook.local', 'ORDER_PAID', 'Thanh toán thành công ORD-00002', '<p>Thanh toán cho đơn hàng ORD-00002 đã được ghi nhận.</p>', 'SENT', FALSE, NOW()),
    (3, 4, 3, 'ORD-00003', 'customer1@springbook.local', 'ORDER_CONFIRMED', 'Đơn hàng ORD-00003 đã xác nhận', '<p>Đơn hàng ORD-00003 đã được xác nhận và chuẩn bị đóng gói.</p>', 'SENT', TRUE, NOW()),
    (4, 5, 4, 'ORD-00004', 'customer2@springbook.local', 'ORDER_SHIPPING', 'Đơn hàng ORD-00004 đang giao', '<p>Đơn hàng ORD-00004 đang trên đường giao đến bạn.</p>', 'PENDING', FALSE, NOW()),
    (5, 4, 5, 'ORD-00005', 'customer1@springbook.local', 'ORDER_CANCELLED', 'Đơn hàng ORD-00005 đã hủy', '<p>Đơn hàng ORD-00005 đã được hủy theo yêu cầu.</p>', 'SENT', TRUE, NOW());
