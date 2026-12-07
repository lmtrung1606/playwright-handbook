# Feature Specification & Implementation Plan: Next.js App Router + Tailwind CSS Migration (`002-nextjs-tailwind-migration`)

**Created**: 2026-12-07
**Status**: Approved — Executing
**Governed By**: `.specify/memory/constitution.md` (v1.1.0)

---

## 1. Goal & Motivation

Chuyển đổi toàn bộ ứng dụng `study-hub/` từ HTML/CSS thuần sang kiến trúc hiện đại **Next.js (App Router + TypeScript) + Tailwind CSS**, đồng thời khắc phục triệt để lỗi chồng chữ trên thanh Topbar ở màn hình iPhone 16 (`393 x 852`) mà người học vừa phản hồi qua ảnh chụp thực tế.

## 2. Functional & Responsive Requirements

- **FR-201 (Next.js + Tailwind Stack)**: Ứng dụng `study-hub/` chạy độc lập trên Next.js (App Router, React 19, TypeScript) và Tailwind CSS tại cổng `4174` (`npm run hub` từ thư mục gốc `d:\AutoBase`), nạp font `Be_Vietnam_Pro` và `JetBrains_Mono` qua `next/font/google` chống giật chữ (CLS = 0).
- **FR-202 (Fix Mobile Topbar Overlap at 360px–430px)**: Trên màn hình `< 640px` (`sm`), thanh Topbar PHẢI tự động rút gọn huy hiệu tiến độ thành dạng compact (`🎯 1/21`) và nút giao diện Sáng/Tối thành nút icon gọn (`☀️` / `🌙`), đảm bảo khoảng cách trống tối thiểu `>= 24px` giữa cụm thương hiệu `AutoBase` bên trái và cụm nút bên phải (0px chồng lấn bounding-box trên iPhone 16 `393x852`).
- **FR-203 (Preserve 100% SSOT & Features)**: Tái sử dụng trực tiếp kho dữ liệu chuẩn `study-hub/data/` (42 bài lý thuyết 4 bước `21 Junior / 14 Middle / 7 Senior`, 18 câu Quiz Soi Bug, 6 nhóm Cheat Sheet, Flashcards SRS, Ghi chú cá nhân, Sao lưu JSON) và giữ nguyên cổng kiểm định `npm run docs:validate`.
- **FR-205 (Clean Product Branding — "Playwright Handbook")**: Giao diện người học PHẢI mang thương hiệu thống nhất là **Playwright Handbook** (Sổ tay Lý thuyết & Ôn tập Phỏng vấn). Tuyệt đối KHÔNG hiển thị các thuật ngữ quy trình phát triển nội bộ (`SDD`, `SSOT`), tên framework xây dựng web (`Next.js`, `Tailwind`), hay đường dẫn ổ cứng cục bộ (`d:\AutoBase`) lên giao diện người dùng.
- **FR-206 (Zero-Emoji Minimalist Vector UI)**: Giao diện người dùng KHÔNG ĐƯỢC sử dụng Emoji màu hệ thống (`🎯`, `🤖`, `🏆`, `💡`, `📜`, `🛠️`, `❌`, `✅`,...). Thay thế bằng hệ thống **Typography tinh gọn** (bỏ icon thừa trên các nhãn lọc `Junior`, `Middle`, `Senior`) kết hợp bộ icon vector đơn sắc nét mảnh đồng nhất **`lucide-react` (`strokeWidth={1.75}`)** ở những nút hành động thực sự cần thiết.

## 3. Tasks (`tasks.md` Consolidated)

- [x] T201 Amend `.specify/memory/constitution.md` (v1.1.0) and create `specs/002-nextjs-tailwind-migration/spec.md`
- [x] T202 Initialize Next.js + TypeScript + Tailwind CSS project inside `d:\AutoBase\study-hub\` keeping `study-hub/data/*.js` untouched
- [x] T203 Implement Server SSOT Loader (`src/lib/ssot.ts`), TypeScript models (`src/types/study.ts`), and memoized Syntax Highlighter (`src/lib/highlight.tsx`)
- [x] T204 Build Tailwind UI Components (`Navbar.tsx` fixing 393px overlap, `SidebarDrawer.tsx`, `HandbookView.tsx`, `PracticeView.tsx`, `CheatSheetView.tsx`, `ReportView.tsx`, `MistakesView.tsx`, `BottomNav.tsx`)
- [x] T205 Wire root `d:\AutoBase\package.json` scripts (`hub`, `hub:build`, `docs:validate`) and verify `npm run hub:build` + `npm run docs:validate`
- [x] T206 Update `practice/00-platform/study-hub-v2.spec.ts` to test the live Next.js app including bounding-box non-overlap assertion at iPhone 16 (`393x852`), Desktop (`1440x900`), and Tablet (`768x1024`)
