# DESIGN.md — Zenvora E-commerce (Storefront + Admin)

> Phiên bản: 1.0 · Ngày: 2026-11-18
> Phạm vi: Toàn bộ giao diện **Customer Storefront** (theo ảnh 1) và **Admin Dashboard** (theo ảnh 2 — phong cách Tabler).
> File này là single source of truth cho CSS variables, bố cục, kích thước, typography và responsive. Mọi component (`renderDashboard()`, `renderCrud()`, `renderView()`, `renderRoute()`...) phải tuân thủ token dưới đây, không hard-code giá trị riêng.

---

## 1. TỔNG QUAN KIẾN TRÚC GIAO DIỆN

```
┌─────────────────────────────────────────────────────────────┐
│  STOREFRONT (khách hàng)          │  ADMIN (quản trị)        │
│  • Topbar + Header + Mega Nav     │  • Top navbar (tabs)     │
│  • Hero + Category sidebar        │  • KPI cards + sparkline │
│  • Product grid, promo, blog      │  • Charts (bar/map/area) │
│  • Newsletter + Footer            │  • CRUD tables + forms   │
│  Community 2 & 5 trong graph      │  Community 0, 7 trong graph│
└─────────────────────────────────────────────────────────────┘
```

- Storefront dùng **nhận diện xanh lá** (thương hiệu Zenvora), nền sáng ấm.
- Admin dùng **neutral xám + xanh dương** (phong cách Tabler), tuyệt đối không dùng màu brand xanh lá — hai khu vực phải phân biệt rõ ràng.

---

## 2. DESIGN TOKENS DÙNG CHUNG

### 2.1 Màu — Storefront
```css
:root {
  /* Brand */
  --st-brand-950: #082D22;   /* footer, topbar nền */
  --st-brand-900: #0B3B2E;   /* header nền tối */
  --st-brand-700: #14563D;
  --st-brand-600: #1B7A4D;   /* nút chính "Shop Now" */
  --st-brand-500: #2E9E67;
  --st-brand-100: #E3F2E9;   /* badge "New" nền */
  --st-brand-50:  #F2F9F4;

  /* Accent */
  --st-coral-500: #F0655A;   /* badge giảm giá, promo thứ nhất */
  --st-coral-100: #FCE7E3;
  --st-amber-400: #F5A623;   /* sao đánh giá */

  /* Neutral */
  --st-ink-900: #1A2421;     /* heading */
  --st-ink-600: #4A5651;     /* body text */
  --st-ink-400: #8A958F;     /* muted, giá gạch */
  --st-line:    #E5EAE7;     /* border card */
  --st-surface: #FFFFFF;
  --st-bg:      #F6F8F7;     /* nền section xen kẽ */
  --st-cream:   #F5F1EA;     /* nền hero */

  /* Trạng thái */
  --st-success: #2E9E67;
  --st-danger:  #E05252;
  --st-warning: #F5A623;
  --st-info:    #3B82C4;
}
```

### 2.2 Màu — Admin
```css
[data-theme="admin"] {
  --ad-primary:   #206BC4;   /* Tabler blue — nút, link, chart chính */
  --ad-primary-600: #1A5CAE;
  --ad-bg:        #F1F5F9;   /* nền trang */
  --ad-surface:   #FFFFFF;   /* card */
  --ad-ink-900:   #182433;   /* heading */
  --ad-ink-600:   #667382;   /* body/muted */
  --ad-line:      #E6EBF1;   /* border card/table */
  --ad-success:   #2FB344;
  --ad-warning:   #F59F00;
  --ad-danger:    #D63939;
  --ad-info:      #4299E1;
  --ad-chart-2:   #84ADFF;   /* series phụ của biểu đồ */
}
```

### 2.3 Typography
| Token | Storefront | Admin |
|---|---|---|
| Font family | `'Plus Jakarta Sans', 'Inter', sans-serif` | `'Inter', sans-serif` |
| Heading | 700–800, letter-spacing -0.02em | 600, letter-spacing -0.01em |
| Body | 400–500 | 400–500 |

| Cỡ chữ (px) | Dùng cho |
|---|---|
| 12 / 0.75rem | badge, label nhỏ, breadcrumb, meta |
| 13 | giá gạch, caption, table sub-text |
| 14 | body mặc định, nav item, button, input, table cell |
| 16 | giá bán, blog title, card title |
| 18 | section subtitle |
| 20 | card title lớn, KPI label |
| 24 | section heading (storefront) |
| 28–32 | hero H1, page title admin |
| 48–56 | hero display (chỉ storefront, màn ≥1200px) |

- Line-height: body 1.6, heading 1.2.
- Số liệu KPI admin dùng tabular-nums: `font-feature-settings: "tnum"`.

### 2.4 Spacing, radius, shadow
```css
--sp-1: 4px;  --sp-2: 8px;  --sp-3: 12px; --sp-4: 16px;
--sp-5: 24px; --sp-6: 32px; --sp-7: 48px; --sp-8: 64px;

--radius-sm: 6px;    /* badge, tag, input admin */
--radius-md: 8px;    /* button, card admin, input storefront */
--radius-lg: 12px;   /* card storefront, banner promo */
--radius-xl: 16px;   /* hero banner, modal */

--shadow-card: 0 1px 3px rgba(16,42,34,.06), 0 4px 12px rgba(16,42,34,.05);
--shadow-pop:  0 8px 24px rgba(16,42,34,.12);
--shadow-admin: 0 1px 2px rgba(24,36,51,.05);
```

### 2.5 Breakpoints & Grid
```css
--bp-xs: 480px;  /* điện thoại nhỏ */
--bp-sm: 768px;  /* tablet dọc */
--bp-md: 992px;  /* tablet ngang / laptop nhỏ */
--bp-lg: 1200px; /* desktop */
--bp-xl: 1400px; /* desktop lớn */
```

| Container | Max-width | Padding ngang |
|---|---|---|
| Storefront | 1280px | 24px (màn ≥1200), 16px (<1200) |
| Admin | 100% fluid (Tabler style) | 24px |

---

## 3. STOREFRONT — CHI TIẾT THEO ẢNH 1

### 3.1 Topbar (thanh thông báo trên cùng)
- Nền `--st-brand-900`, chữ trắng 13px, cao **36px**.
- Nội dung căn giữa, icon nhỏ 14px trước mỗi thông báo, phân cách bằng `|`.
- 3 mục: `✈ Free Shipping on Orders Over $50` · `↺ Easy 30-Day Returns` · `✦ Get 10% Off on Your First Order!`
- Góc phải: chọn ngôn ngữ `English ▾` và icon mạng xã hội.
- Responsive <768px: chỉ giữ 1 thông báo, cuộn chữ hoặc ẩn phần phải.

### 3.2 Header chính
- Nền trắng, cao **72px**, border-bottom 1px `--st-line`.
- Bố cục 4 cột trong container 1280px:
  - **Logo** (cột 1, ~180px): icon lá SVG 36×36 màu brand-600 + wordmark "Zenvora" 22px/800 + tagline "Live Better, Every Day." 11px italic.
  - **Search** (cột 2, flex-grow): input cao 44px, radius 8px, nền `--st-bg`, placeholder 14px "Search for products, brands and more…"; nút tìm bên phải 44×44 nền `--st-brand-600`, icon kính lúp trắng; focus ring 2px `--st-brand-500` offset 2px.
  - **Account** (cột 3): icon user + 2 dòng chữ: "Account" 12px / "Sign in" 11px.
  - **Wishlist** và **Cart** (cột 4): mỗi nút gồm icon + nhãn 12px; giỏ hàng có badge số **cao 18px, min-width 18px, radius 50%**, nền `--st-coral-500`, chữ trắng 11px/700, absolute -top 4px -right 4px.
- Responsive: <992px ẩn nhãn chữ chỉ giữ icon; <576px search chuyển xuống hàng riêng full-width (header cao tự động).

### 3.3 Thanh điều hướng chính
- Nền trắng, cao **48px**, chữ 14px/600 màu `--st-ink-600`.
- Các mục: Home (active — màu `--st-brand-600`, underline 2px dài 24px bottom), Deals, New Arrivals, Best Sellers, Brands, Gift Cards, Track Order.
- Khoảng cách giữa các mục 28px; hover chuyển `--st-ink-900` + underline mờ.
- Căn trái trong container (không full-bleed).
- <992px: chuyển thành hamburger, mở drawer trái 320px.

### 3.4 Hero + Category sidebar
- Bố cục: sidebar trái **260px** + hero bên phải **flex-1**, gap 24px.
- **Sidebar "Shop by Category"**: nền trắng, radius 12px, border `--st-line`.
  - Header "☰ Shop by Category" 15px/700, cao 48px nền `--st-brand-50`.
  - Item: icon 18px (stroke 1.8px) + tên 14px, cao 44px, padding-x 16px, chevron `›` phải.
  - Danh mục: Electronics, Fashion, Home & Living, Beauty & Personal Care, Health & Wellness, Sports & Outdoors, Toys & Kids, Groceries & Essentials, Automotive, Office & Stationery, More Categories.
  - Hover: nền `--st-brand-50`, chữ `--st-brand-700`.
- **Hero banner**: cao **380px** (màn ≥1200), nền gradient `--st-cream → #EFE9DF`, radius 16px, overflow hidden.
  - Bên trái: eyebrow nhỏ, H1 "Upgrade Your Everyday" **48px/800** (2 dòng), sub 16px/500 màu `--st-ink-600`, nút **Shop Now** cao 48px, padding-x 28px, nền `--st-brand-600`, chữ trắng 15px/700, icon `→` 16px, radius 8px; hover nâng lên `--st-brand-700` + shadow.
  - Bên phải: ảnh sofa nội thất, phủ 55% chiều rộng, object-fit cover, có overlay chữ thư pháp "A Better Home, A Brighter You".
  - Dot indicators: 3 chấm 8px, active dài 24px, nằm absolute bottom 16px left 24px.
- <992px: sidebar ẩn (thành dropdown trên nav), hero cao 320px, H1 giảm còn 32px; <576px hero cao auto, ảnh phía trên, text phía dưới, nút full-width.

### 3.5 Hàng trust badges
- 4 ô ngang, nền trắng, radius 12px, padding 20px 24px, gap 24px.
- Mỗi ô: icon 28px màu brand + tiêu đề 14px/700 + phụ đề 12px `--st-ink-400`.
- Nội dung: Free Shipping / On orders over $50 · Easy Returns / 30-day hassle free · 24/7 Support / We're always here · Secure Payments / Shop with confidence.
- <768px: 2×2 grid; <480px: cuộn ngang (scroll-snap).

### 3.6 Section header dùng chung
- Tiêu đề 24px/800 `--st-ink-900`, link "View All →" 14px/600 `--st-brand-600` căn phải cùng baseline.
- Margin-bottom section: 24px; padding section: 48px 0 (section xen kẽ nền `--st-bg`).

### 3.7 Product card (New Arrivals / Featured / Best Sellers)
- Nền trắng, radius 12px, border 1px `--st-line`, padding 16px, hover: `translateY(-4px)` + `--shadow-pop`, transition 200ms ease.
- **Ảnh**: tỷ lệ 1:1, nền `--st-bg`, radius 8px, hover ảnh scale 1.05 (overflow hidden).
- **Badge góc trái trên** (absolute, 8px 8px):
  - "New": nền `--st-brand-600`, chữ trắng 11px/700, padding 4px 10px, radius 4px (pill).
  - "-20%": nền `--st-coral-500`, dạng rounded 8px, cùng spec chữ.
- **Tên sản phẩm**: 15px/600, 1 dòng ellipsis.
- **Phụ đề**: 13px `--st-ink-400` (vd "Everyday Use").
- **Giá**: 17px/800 `--st-ink-900`; giá gạch 13px `--st-ink-400` đặt sau nếu có; tiết kiệm % màu `--st-coral-500`.
- **Đánh giá**: 5 sao 14px `--st-amber-400` + `(120)` 12px `--st-ink-400`.
- **Nút thao tác ẩn**: hover card hiện nút "Add to Cart" cao 40px full-width, nền `--st-brand-600` chữ trắng, thay vào vị trí đánh giá (hoặc slide từ dưới).
- Grid: màn ≥1200 → **5 cột**; 992–1199 → 4 cột; 768–991 → 3 cột; 480–767 → 2 cột; <480 → 1 cột (hoặc carousel).

### 3.8 Banner promo đôi
- 2 banner ngang mỗi cột (grid 2 cột, gap 24px), cao **260px**, radius 16px.
- Banner 1 (fashion): nền `#FBE3DE`, chữ đen "Style That Moves With You" 32px/800 + sub 14px + nút đen "Shop Fashion →" cao 40px radius 8px; badge tròn "UP TO 50% OFF" nền `--st-coral-500` chữ trắng 12px/800, kích thước 96px, absolute top 16px right 16px.
- Banner 2 (home): nền `#E8F1E9` tương tự, badge "UP TO 40% OFF" nền `--st-brand-700`.
- Ảnh ngườimẫu/sản phẩm absolute phải, cao 100%.
- <768px: xếp dọc, cao 220px, badge thu 72px.

### 3.9 Blog "From Our Blog"
- 3 card ngang: ảnh 16:10 radius 8px + tiêu đề 15px/700 (2 dòng clamp) + meta "Home Tips · Sep 10, 2026" 12px `--st-ink-400`.
- <768px: cuộn ngang snap, card min-width 280px.

### 3.10 Newsletter
- Section nền trắng trong container, radius 16px, border `--st-line`, padding 32px 40px, bố cục 2 cột: trái icon lá trong vòng tròn + "Join the Zenvora Community" 20px/800 + sub 13px; phải form gồm input cao 48px (placeholder "Enter your email address", nền `--st-bg`) + nút **Subscribe** cao 48px padding-x 28px nền `--st-brand-600`.
- <768px: xếp dọc, nút full-width.

### 3.11 Shop Top Brands
- Hàng logo 8 thương hiệu (Apple, Samsung, Nike, adidas, LEGO, Philips, Canon, The North Face): grayscale(100%) opacity .7, hover về nguyên màu, cao logo max 32px, căn giữa, gap 48px.
- <768px: cuộn ngang.

### 3.12 Footer
- Nền `--st-brand-950`, chữ `#B9CFC5`, padding 64px 0 32px.
- Bố cục 5 cột trong container 1280px:
  1. **Brand** (~280px): logo + mô tả 13px + icon mạng xã hội (Facebook, Instagram, YouTube, Pinterest, TikTok) 36px circle border `#2A4A3F`, hover nền `--st-brand-600`.
  2. **Shop**: All Categories, Best Sellers, New Arrivals, Special Offers, Gift Cards.
  3. **Help**: Track Order, Returns & Refunds, Shipping Info, Size Guide, FAQ.
  4. **Company**: About Us, Careers, Blog, Press, Contact Us.
  5. **Download Our App**: badge Google Play + App Store, cao 44px.
- Link 14px, line-height 2.2, hover trắng.
- Bottom bar: border-top 1px `#1E3A30`, chữ 12px, gồm `© 2026 Zenvora. All rights reserved.` trái và `Privacy Policy | Terms of Service | Sitemap` phải, padding 20px 0.
- <992px: 2 cột; <576px: 1 cột, bottom bar xếp dọc căn giữa.

---

## 4. ADMIN DASHBOARD — CHI TIẾT THEO ẢNH 2 (phong cách Tabler)

### 4.1 Top navbar
- Nền trắng, cao **56px**, border-bottom 1px `--ad-line`, sticky top 0, z-index 1000.
- Bố cục: logo "tabler"-style bên trái (icon hình thoi + wordmark 18px/700) → các tab: Home, Interface ▾, Form elements, Extra ▾, Layout ▾, 5790 icons, Emails, Illustrations, Help ▾ — tab active: chữ `--ad-primary`, border-bottom 2px `--ad-primary`.
- Góc phải: nút "Source code", "Sponsor", icon moon (dark mode toggle), icon chuông có chấm đỏ, avatar 32px radius 50% + tên "Pawel Kuna / UI Designer" (dropdown).
- Tab chữ 14px/500 `--ad-ink-600`, padding-x 16px; <1200px tab thu gọn, chỉ giữ Home + dropdown "More"; <768px dùng hamburger.

### 4.2 Page header
- Dòng nhãn 11px/600 uppercase `--ad-ink-600` tracking 0.08em ("OVERVIEW"), tiêu đề "Dashboard" 28px/600 `--ad-ink-900`.
- Góc phải: nút "New view" (outline, cao 36px) + nút "Create new report" (solid `--ad-primary`, cao 36px, icon `+`).
- Margin-bottom 24px.

### 4.3 KPI cards (hàng đầu)
- Grid 4 cột (xl), 2 cột (md), 1 cột (sm); gap 16px.
- Card: nền `--ad-surface`, radius 8px, `--shadow-admin`, border 1px `--ad-line`, padding 20px.
- Cấu trúc: label 11px/600 uppercase `--ad-ink-600` + dropdown "Last 7 days ▾" 12px góc phải → giá trị 28px/600 `tnum` → sparkline 60px.
- KPI mẫu: SALES `75%` + progress bar (track `--ad-line` cao 4px, fill `--ad-primary`) + "Conversion rate" 13px + `7% ↗` màu success; REVENUE `$4,300` + `8% ↗`; NEW CLIENTS `6,782` + `0% —`; ACTIVE USERS `2,986` + `4% ↗` + mini bar chart.
- Số % thay đổi: success `--ad-success`, giảm `--ad-danger`, ngang `--ad-ink-600`.

### 4.4 Card chỉ số có icon (hàng 2)
- 4 card ngang: icon 40×40 radius 8px nền pastel (blue/green/black/facebook) + con số 20px/600 + caption 12px `--ad-ink-600`.
- Ví dụ: `$ 132 Sales / 12 waiting payments`, `🛒 78 Orders / 32 shipped`.

### 4.5 Biểu đồ
- Card chart: nền trắng, radius 8px, padding 20px, tiêu đề 16px/600.
- **Traffic summary**: bar chart, 2 series (xanh `--ad-primary` + xanh nhạt `--ad-chart-2`), gridline `#E9EEF4` dashed, axis label 11px `--ad-ink-600`, cao chart ~300px.
- **Locations**: world map, quốc gia có dữ liệu màu `--ad-primary`, hover tooltip; chiếm card nửa trang.
- **Development activity**: area chart, fill gradient `--ad-primary` 20% → 0%, line 2px, cao ~240px.
- **Storage**: progress bar stacked 4 đoạn (Regular 915MB `--ad-primary`, System 415MB `--ad-info`, Shared 201MB `--ad-success`, Free 612MB `--ad-line`) cao 8px + legend dạng chấm màu 10px + label 12px.
- Dùng Chart.js v4 (đã có trong dependencies: `chart.js@^4.6.1`) — mọi chart phải đi qua helper `chartBase()` / `chartPalette()` / `colorAlpha()` / `destroyCharts()` để tránh leak và đồng bộ màu.

### 4.6 Bảng CRUD (Products/Orders/Customers/Accounts — map với `renderCrud()`)
- Card nền trắng radius 8px, header gồm title 16px/600 + nút "Export" (dùng `exceljs`) + nút "New" solid primary cao 36px.
- Bảng: header nền `#F8FAFC`, chữ 12px/600 uppercase `--ad-ink-600`, row cao 48px, border-bottom 1px `--ad-line`, cell 14px.
- Số tiền dùng `compactMoney()`; ngày dùng `formatDayShort()`; trạng thái là badge pill: padding 3px 10px, radius 50rem, 12px/600 (success nền `#E6F6E9` chữ `#2FB344`, warning nền `#FEF4E3` chữ `#F59F00`, danger nền `#FBE9E9` chữ `#D63939`).
- Pagination: căn phải, nút 32px border `--ad-line`, active nền `--ad-primary` trắng.
- Hành động row: icon edit/trash 16px, hover danger.

### 4.7 Form (modal/drawer)
- Modal: max-width 560px, radius 12px, padding 24px, overlay rgba(24,36,51,.5), animation scale .95→1 150ms.
- Input/Textarea/Select: cao 40px, radius 6px, border `--ad-line`, focus border `--ad-primary` + ring 3px rgba(32,107,196,.15); label 13px/600 trên input.
- Nút: primary cao 40px padding-x 20px radius 8px; secondary outline.

### 4.8 Dark mode admin (toggle moon)
```css
[data-theme="admin"][data-mode="dark"] {
  --ad-bg: #0F1722; --ad-surface: #151F2C; --ad-ink-900: #E7EEF5;
  --ad-ink-600: #8A97A8; --ad-line: #243348;
}
```

---

## 5. RESPONSIVE TỔNG HỢP

| Màn | Storefront | Admin |
|---|---|---|
| ≥1400 | Container 1280, hero 380px, 5 sản phẩm/hàng | KPI 4 cột |
| 1200–1399 | Như trên | KPI 4 cột, chart 2 cột |
| 992–1199 | 4 sản phẩm/hàng, sidebar ẩn → dropdown | KPI 2 cột |
| 768–991 | 3 sản phẩm, promo xếp dọc, footer 2 cột | KPI 2 cột, nav hamburger |
| 480–767 | 2 sản phẩm, header search xuống hàng 2 | KPI 1 cột, table cuộn ngang |
| <480 | 1 cột (hoặc carousel), nút full-width | Card full-bleed, font -1px |

- Nguyên tắc: mobile-first cho storefront; admin ưu tiên desktop nhưng table bắt buộc `overflow-x: auto` với `min-width: 720px` cho bảng.
- Ảnh dùng `srcset` (480/768/1200), lazy-load (`loading="lazy"`), giữ tỷ lệ bằng aspect-ratio để tránh CLS.

---

## 6. TRẠNG THÁI & TƯƠNG TÁC

| Element | Default | Hover | Active/Focus | Disabled |
|---|---|---|---|---|
| Nút primary ST | bg brand-600, trắng | bg brand-700 + shadow-pop | translateY(0) ring 3px brand-100 | opacity .5 |
| Nút primary AD | bg ad-primary | bg primary-600 | ring 3px rgba(32,107,196,.2) | opacity .5 |
| Link nav ST | ink-600 | ink-900 underline | brand-600 + underline đậm | — |
| Card ST | border line | shadow-pop, translateY(-4px) | — | — |
| Input | border line | border ink-400 | border primary + ring | bg bg |
| Toast/Alert | slide-in top-right 16px, radius 8px, auto-dismiss 4s, dùng `esc()` khi render nội dung động | | | |

- Mọi transition: 150–200ms ease-out.
- Loading: skeleton pulse (nền `--ad-line`/gray-200, animation opacity .6↔1 1.2s) thay cho spinner cho card/table; nút dùng spinner 16px kèm chữ.
- Focus visible toàn site: outline 2px `--st-brand-500` (hoặc `--ad-primary`), offset 2px — không bỏ trống vì lý do accessibility.

---

## 7. QUY ƯỚC KỸ THUẬT (khớp với codebase hiện có)

1. CSS đặt ở 1 file tokens + 2 file con (`storefront.css`, `admin.css`); **không hard-code màu/px** ngoài token.
2. Nội dung động luôn qua `esc()` trước khi inject HTML (chống XSS — `esc()` là god node 13 edges, dùng mọi nơi).
3. Route storefront → `renderRoute()` + `renderView()`; route admin → `renderDashboard()` + `renderCrud()`; mọi view con mount/unmount gọi `destroyCharts()`.
4. Dữ liệu sản phẩm/đơn/khách từ API qua `api()`; khi Supabase tắt (`dbEnabled() === false`) dùng `fallbackRequest()` + `emptyState()` hiển thị trạng thái rỗng: icon 48px + tiêu đề 16px + nút retry.
5. Biểu đồ admin chỉ qua `chartBase()`; export Excel qua module Report Export (`exceljs`) — không tự viết hàm export mới.
6. Icon dùng bộ SVG stroke 1.8px thống nhất (lucide/tabler-icons inline), không mix icon font.
7. Ảnh: product dùng `img()` helper, gallery dùng `gallery()`, giữ alt mô tả.

---

## 8. CHECKLIST NGHIỆM THU

- [ ] Topbar/header/footer storefront khớp ảnh 1 tại breakpoint ≥1200px
- [ ] Hero có dot indicator, nút Shop Now đúng spec 48px
- [ ] Card sản phẩm: badge New/%, sao vàng, giá đúng cỡ; hover có Add to Cart
- [ ] Promo đôi: badge tròn 96px "UP TO 50%/40% OFF"
- [ ] Admin: navbar tab, 4 KPI card, bar chart + map + area chart + storage bar
- [ ] Dark mode admin hoạt động
- [ ] Table CRUD: badge trạng thái màu đúng, export Excel
- [ ] Không CLS > 0.1, ảnh lazy-load, nút chạm mobile ≥44px
- [ ] 480px: không ngang scroll (trừ bảng admin có wrapper)
