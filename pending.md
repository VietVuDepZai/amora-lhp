# pending.md — Trạng thái sau lần làm “làm hết các phần còn lại”

> Cập nhật: 2026-11-19  
> Repo: `D:\KTPL`. Dev server thường `http://localhost:3000`.

## Đã làm (xác nhận bằng code + kiểm tra nhanh)
- **Bộ lọc `#/products`**: `app.js` render filter có header nút `#filterToggle` (aria), `storefront.css` thêm style nút + `filter-panel__body.is-collapsed`, trên `max-width: 991px` mặc định thu gọn rồi có thể bật/tắt (logic trong `renderListing`). Đã chạy `node --check app.js`.
- **Việt hóa / dọn mojibake (phần chính)**: `app.js` sửa nhiều chuỗi toast/modal/checkout/wishlist/loading, `admin.js` sửa nhãn view và một số thông báo lỗi; đã chạy `node --check app.js admin.js server.js`.
- **Ảnh chụp (temp)**: `C:\Users\ADMIN\AppData\Local\Temp\opencode\mobile-home.png`, `mobile-products.png`, `mobile-products2.png` (sau khi thêm toggle). Các ảnh admin/home trước đó vẫn còn trong temp nếu chưa xóa.

## Cần bạn/ai đó xác nhận trên trình duyệt thật (không thay thế được hoàn toàn bằng headless)
1. **Toast**: thêm giỏ, đăng nhập/đăng xuất, wishlist, submit checkout lỗi (nếu có), newsletter — kiểm tra vị trí, màu success/error, text VN, trên mobile không che nút quan trọng.
2. **Loading / căn lề**: chuyển route thấy `.store-loading` căn giữa; admin loading/spinner căn giữa.
3. **Responsive audit chi tiết**: `#/`, `#/products`, chi tiết SP, giỏ, checkout, wishlist, account + admin 1280/900/720 (overflow ngang, nút chật, menu). 
4. **Admin dark theme**: bật đúng cách trong UI rồi chụp `admin-dark.png` (lần trước script chụp không đảm bảo đã bật theme).
5. **Rà soát thêm mojibake**: quét nhanh các trang thực tế; nếu còn ký tự lạ, sửa bằng editor UTF-8 (tránh PowerShell pipe ghi đè).

## Gợi ý lệnh
```powershell
node --check D:\KTPL\app.js
node --check D:\KTPL\admin.js
node --check D:\KTPL\server.js
```

**Nếu cần mình làm tiếp trên code:** nêu cụ thể màn hình/breakpoint và mô tả lỗi (screenshot path hoặc mô tả).