## Yêu cầu chỉnh sửa và hoàn thiện website

### 1. Tinh gọn giao diện
- **From Our Blog:** Xóa hoàn toàn phần này vì không cần thiết.
- **Shop Top Brands:** Xóa hoàn toàn phần này.
- **Footer:** Tối giản nội dung, chỉ giữ lại:
  - Copyright.
  - Phần credit sau:

  ```html
  <footer class="credit">Author • <a href="https://www.kaggle.com/noahkun" target="_blank" rel="noopener noreferrer">trviet</a></footer>
  ```

- Loại bỏ những nội dung không cần thiết như:
  - Tài khoản demo.
  - Thông tin Supabase.
  - Các thông tin kỹ thuật dành cho nhà phát triển.
  - Những hướng dẫn hoặc ghi chú không cần thiết đối với người dùng cuối.

### 2. Bổ sung quản lý Categories trong Database
- Bổ sung bảng `categories` trong database để quản lý danh mục sản phẩm.
- Tạo sẵn một số categories mặc định để có thể sử dụng ngay.
- Cho phép quản trị viên:
  - Thêm category mới.
  - Chỉnh sửa tên category.
  - Xóa category không còn sử dụng.
  - Quản lý các tag/category một cách linh hoạt.
- Tích hợp chức năng quản lý categories vào trang quản trị (Admin Dashboard).
- Khi thêm hoặc chỉnh sửa sản phẩm, cho phép chọn category/tag đã có sẵn thay vì phải nhập thủ công.
- Đảm bảo dữ liệu categories được đồng bộ giữa database, trang quản trị và giao diện hiển thị sản phẩm.

### 3. Bổ sung chức năng Upload hình ảnh
- Thay thế phương thức nhập URL hình ảnh bằng chức năng upload ảnh trực tiếp từ máy tính.
- Cho phép quản trị viên chọn và tải ảnh từ file trên thiết bị.
- Có thể xem trước hình ảnh trước khi lưu sản phẩm.
- Hỗ trợ thay đổi hoặc xóa ảnh đã upload.
- Tích hợp với Supabase Storage để lưu trữ hình ảnh.
- Đảm bảo hình ảnh được hiển thị chính xác ở trang sản phẩm và các khu vực liên quan.
- Xử lý hợp lý các trường hợp upload thất bại, file không hợp lệ hoặc dung lượng vượt giới hạn.

### 4. SQL làm sạch dữ liệu sản phẩm
- Cung cấp một đoạn SQL riêng để xóa toàn bộ sản phẩm hiện có trong database, giúp tôi có thể tự thêm lại sản phẩm từ đầu.
- Chỉ xóa dữ liệu sản phẩm, không xóa cấu trúc bảng, categories, tài khoản người dùng hoặc các thiết lập khác.
- Kiểm tra các khóa ngoại và quan hệ dữ liệu liên quan để tránh lỗi khi thực thi.
- Không tự động chạy câu lệnh SQL này. Chỉ cung cấp để tôi chủ động thực thi khi cần.

### 5. Yêu cầu chung
- Giữ nguyên các chức năng hiện có đang hoạt động tốt.
- Không làm ảnh hưởng đến hệ thống đăng nhập, phân quyền Admin và kết nối Supabase.
- Tối ưu giao diện theo hướng tối giản, chuyên nghiệp và thân thiện với người dùng.
- Chỉ hiển thị những thông tin thực sự cần thiết trên giao diện công khai.
- Các chức năng quản trị và thông tin kỹ thuật nên được xử lý ở backend hoặc khu vực Admin phù hợp, không hiển thị cho khách truy cập thông thường.
- Đảm bảo các thay đổi được tích hợp hoàn chỉnh, đồng bộ giữa Frontend, Backend và Database.