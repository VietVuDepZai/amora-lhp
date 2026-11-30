# Graph Report - KTPL  (2026-11-23)

## Corpus Check
- 42 files · ~36,481 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .css 3, (none) 1)

## Summary
- 575 nodes · 1272 edges · 27 communities (24 shown, 3 thin omitted)
- Extraction: 93% EXTRACTED · 7% INFERRED · 0% AMBIGUOUS · INFERRED: 90 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `ce1f4012`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Admin Interface
- ../backend/middleware/auth.js
- Customer Storefront
- admin.js
- app.js
- Store Data
- Dependencies
- backend/lib/store.js
- 3. STOREFRONT — CHI TIẾT THEO ẢNH 1
- Tiêu Chí Cho Một Website Đẹp — Hướng Dẫn Đầy Đủ
- backend/routes/orders.js
- backend/routes/reports.js
- backend/routes/auth.js
- backend/lib/supabase.js
- uploads.js
- settings.js
- site.js
- Current system
- Yêu cầu chỉnh sửa và hoàn thiện website
- vercel.json
- FEATURE_SETUP.md
- copilot-instructions.md
- README.md
- ../backend/routes/reports.js
- ../backend/lib/supabase.js
- ../backend/routes/auth.js
- express

## God Nodes (most connected - your core abstractions)
1. `api()` - 24 edges
2. `express` - 22 edges
3. `renderView()` - 19 edges
4. `esc()` - 17 edges
5. `renderDashboard()` - 16 edges
6. `showAdminToast()` - 15 edges
7. `dbEnabled()` - 15 edges
8. `renderCrud()` - 14 edges
9. `renderRoute()` - 14 edges
10. `api()` - 14 edges

## Surprising Connections (you probably didn't know these)
- `7. QUY ƯỚC KỸ THUẬT (khớp với codebase hiện có)` --references--> `gallery()`  [INFERRED]
  DESIGN.md → backend/lib/store.js
- `7. QUY ƯỚC KỸ THUẬT (khớp với codebase hiện có)` --references--> `img()`  [INFERRED]
  DESIGN.md → backend/lib/store.js
- `DESIGN.md — Zenvora E-commerce (Storefront + Admin)` --references--> `renderDashboard()`  [INFERRED]
  DESIGN.md → admin.js
- `DESIGN.md — Zenvora E-commerce (Storefront + Admin)` --references--> `renderCrud()`  [INFERRED]
  DESIGN.md → admin.js
- `DESIGN.md — Zenvora E-commerce (Storefront + Admin)` --references--> `renderView()`  [INFERRED]
  DESIGN.md → admin.js

## Import Cycles
- None detected.

## Communities (27 total, 3 thin omitted)

### Community 0 - "Admin Interface"
Cohesion: 0.09
Nodes (63): activate(), api(), applyTheme(), cashflowByDay(), chartBase(), chartCard(), chartPalette(), closeForm() (+55 more)

### Community 1 - "../backend/middleware/auth.js"
Cohesion: 0.16
Nodes (16): getSession(), dbEnabled(), bearer(), loadUser(), requireAdmin(), requireAuth(), readAccounts(), express (+8 more)

### Community 2 - "Customer Storefront"
Cohesion: 0.18
Nodes (32): addToCart(), api(), cartTotal(), closeModal(), currentRoute(), emptyState(), esc(), fallbackRequest() (+24 more)

### Community 3 - "admin.js"
Cohesion: 0.07
Nodes (84): activate(), addressMapUrl(), api(), applyTheme(), cashflowByDay(), changeOwnPassword(), chartBase(), chartCard() (+76 more)

### Community 4 - "app.js"
Cohesion: 0.11
Nodes (42): addressMapUrl(), addToCart(), api(), cartTotal(), closeModal(), currentRoute(), emptyState(), esc() (+34 more)

### Community 5 - "Store Data"
Cohesion: 0.13
Nodes (15): accounts, clone(), create(), customers, descriptions, find(), gallery(), img() (+7 more)

### Community 6 - "Dependencies"
Cohesion: 0.09
Nodes (31): dependencies, chart.js@^4.6.1, cors@^2.8.5, dotenv@^18.0.10, exceljs@^4.4.0, express@^4.21.2, @supabase/supabase-js@^2.49.0, name (+23 more)

### Community 7 - "backend/lib/store.js"
Cohesion: 0.10
Nodes (28): accounts, categories, cleanDescriptions, clone(), create(), customers, descriptions, filterProducts() (+20 more)

### Community 8 - "3. STOREFRONT — CHI TIẾT THEO ẢNH 1"
Cohesion: 0.06
Nodes (31): 1. TỔNG QUAN KIẾN TRÚC GIAO DIỆN, 2.1 Màu — Storefront, 2.2 Màu — Admin, 2.3 Typography, 2.4 Spacing, radius, shadow, 2.5 Breakpoints & Grid, 2. DESIGN TOKENS DÙNG CHUNG, 3.10 Newsletter (+23 more)

### Community 9 - "Tiêu Chí Cho Một Website Đẹp — Hướng Dẫn Đầy Đủ"
Cohesion: 0.09
Nodes (22): 10. Checklist đánh giá nhanh, 11. Công cụ kiểm tra gợi ý, 1. Mở đầu, 2.1. Bố cục (Layout), 2.2. Màu sắc (Color), 2.3. Typography (Chữ), 2.4. Hình ảnh & đa phương tiện, 2.5. Icon & minh họa (+14 more)

### Community 10 - "backend/routes/orders.js"
Cohesion: 0.15
Nodes (15): normalizeOrderItems(), normalizeShippingAddress(), validCustomerName(), validPhone(), normalizeVnd(), crypto, DELIVERY_STATUSES, express (+7 more)

### Community 11 - "backend/routes/reports.js"
Cohesion: 0.17
Nodes (16): addCashflowSheet(), addFinanceSheet(), addOrdersSheet(), addProductsSheet(), addRevenueSheet(), addTopProductsSheet(), dayKey(), ExcelJS (+8 more)

### Community 12 - "backend/routes/auth.js"
Cohesion: 0.20
Nodes (14): createSession(), crypto, deleteSession(), getSession(), sessions, bearer(), loadUser(), requireAdmin() (+6 more)

### Community 13 - "backend/lib/supabase.js"
Cohesion: 0.18
Nodes (11): createAuthClient(), { createClient }, dotenv, getStatus(), path, probe(), status, app (+3 more)

### Community 14 - "uploads.js"
Cohesion: 0.27
Nodes (8): crypto, ensureBucket(), express, hasValidImageSignature(), IMAGE_TYPES, router, storageReady(), uploadImage()

### Community 15 - "settings.js"
Cohesion: 0.28
Nodes (6): broadcast(), orderUpdated(), configured, DEFAULT_SETTINGS, express, router

### Community 16 - "site.js"
Cohesion: 0.39
Nodes (7): applyBrand(), escapeHtml(), getPublicConfig(), getRealtimeClient(), loadBrand(), subscribeRealtime(), watchBrand()

### Community 17 - "Current system"
Cohesion: 0.29
Nodes (6): Admin, Current system, Deployment and local commands, Project Guide, Server and data, Storefront

### Community 18 - "Yêu cầu chỉnh sửa và hoàn thiện website"
Cohesion: 0.29
Nodes (6): 1. Tinh gọn giao diện, 2. Bổ sung quản lý Categories trong Database, 3. Bổ sung chức năng Upload hình ảnh, 4. SQL làm sạch dữ liệu sản phẩm, 5. Yêu cầu chung, Yêu cầu chỉnh sửa và hoàn thiện website

### Community 19 - "vercel.json"
Cohesion: 0.50
Nodes (3): builds, routes, version

### Community 23 - "../backend/routes/reports.js"
Cohesion: 0.17
Nodes (16): addCashflowSheet(), addFinanceSheet(), addOrdersSheet(), addProductsSheet(), addRevenueSheet(), addTopProductsSheet(), dayKey(), ExcelJS (+8 more)

### Community 24 - "../backend/lib/supabase.js"
Cohesion: 0.18
Nodes (11): configured, { createClient }, dotenv, getStatus(), path, probe(), status, app (+3 more)

### Community 25 - "../backend/routes/auth.js"
Cohesion: 0.24
Nodes (8): createSession(), crypto, deleteSession(), sessions, demoLogin(), demoPasswords, express, router

### Community 26 - "express"
Cohesion: 0.50
Nodes (3): express, router, express

## Knowledge Gaps
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `7. QUY ƯỚC KỸ THUẬT (khớp với codebase hiện có)` connect `admin.js` to `3. STOREFRONT — CHI TIẾT THEO ẢNH 1`, `app.js`?**
  _High betweenness centrality (0.271) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `renderView()` (e.g. with `admin.js` and `7. QUY ƯỚC KỸ THUẬT (khớp với codebase hiện có)`) actually correct?**
  _`renderView()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `Admin Interface` be split into smaller, more focused modules?**
  _Cohesion score 0.08502939846223428 - nodes in this community are weakly interconnected._
- **Why does `express` connect `express` to `../backend/middleware/auth.js`, `Dependencies`, `backend/lib/store.js`, `backend/routes/orders.js`, `backend/routes/reports.js`, `backend/routes/auth.js`, `backend/lib/supabase.js`, `uploads.js`, `settings.js`, `../backend/routes/reports.js`, `../backend/lib/supabase.js`, `../backend/routes/auth.js`?**
  _High betweenness centrality (0.199) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `renderDashboard()` (e.g. with `normalizeOrder()` and `7. QUY ƯỚC KỸ THUẬT (khớp với codebase hiện có)`) actually correct?**
  _`renderDashboard()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `admin.js` be split into smaller, more focused modules?**
  _Cohesion score 0.06818181818181818 - nodes in this community are weakly interconnected._
- **Why does `gallery()` connect `admin.js` to `backend/lib/store.js`?**
  _High betweenness centrality (0.126) - this node is a cross-community bridge._