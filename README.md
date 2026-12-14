# AutoBase — Playwright Handbook & Study Hub v2.0 🎭

**AutoBase (Playwright Handbook)** là nền tảng tự học **Playwright & Modern Test Automation** ứng dụng AI (**AI-First**), kết hợp giữa **Web Study Hub (Next.js 15)** lưu tiến độ học tập trên Cloud, ứng dụng **Practice Sandbox** chạy local để thực hành viết test trực tiếp, và quy trình **5-Step Mastery Loop** giúp nắm sâu bản chất lý thuyết lẫn luyện phản xạ phỏng vấn cho 42 khái niệm cốt lõi (`C01` → `C42`).

* **Live Demo (Study Hub):** https://playwright-handbook.vercel.app/

---

## 🚀 Tính năng nổi bật

### 1. Study Hub v2.0 (Web App — Next.js 15)
* **Giao diện tối giản & trực quan:** Xây dựng bằng **Next.js 15 + React 19 + Tailwind CSS v4**, hiển thị sổ tay lý thuyết, tiến độ từng chặng và báo cáo học tập cá nhân (hỗ trợ xem tốt trên cả Desktop & Mobile, sẵn sàng deploy lên Vercel).
* **Xác thực Google OAuth & Approval Gate:** Tích hợp **NextAuth v5** kèm cơ chế xét duyệt quyền truy cập (**Approval Gate**) và thông báo email (`nodemailer`).
* **Lưu tiến độ Cloud theo tài khoản Gmail:** Kết nối **Neon Serverless Postgres** và **Upstash Redis** để đồng bộ tiến độ học tập riêng biệt cho từng người dùng.

### 2. Quy trình học 5 bước ứng dụng AI (5-Step Mastery Loop)
Mỗi định nghĩa (`C01` → `C42` trong [STUDY_PROGRESS.md](./STUDY_PROGRESS.md)) được học theo vòng lặp 5 bước:
1. **Bản chất & Mental Model:** Hiểu lý do khái niệm ra đời, giải quyết vấn đề gì và cơ chế hoạt động ngầm.
2. **Cú pháp & Thực tế:** Ví dụ TypeScript chuẩn áp dụng ngay trên ứng dụng local `sandbox-app`.
3. **Anti-patterns & Bẫy phỏng vấn:** So sánh ĐÚNG vs SAI và phân biệt các khái niệm dễ nhầm lẫn.
4. **Hỏi xoáy phỏng vấn (Interview Drill):** AI đóng vai Technical Interviewer hỏi xoáy, chấm điểm và bổ sung từ khóa chuyên môn.
5. **Micro-Lab & Code Review:** Thực hành viết/sửa bài test trong `practice/`, chạy xanh với Playwright và review theo chuẩn Clean Automation.

### 3. Local Practice Sandbox & Docs-as-Code
* **Ứng dụng Sandbox local (`sandbox-app/server.js`):** Tự động chạy tại `http://127.0.0.1:4173` khi chạy Playwright test.
* **Kiểm định đồng bộ tài liệu (SDD — Docs as Single Source of Truth):** Script `npm run docs:validate` kiểm tra đồng bộ giữa tài liệu nguồn và ứng dụng Study Hub.

---

## 🛠️ Công nghệ sử dụng (Tech Stack)

| Thành phần | Công nghệ |
| :--- | :--- |
| **Test Automation** | Playwright (`@playwright/test`), TypeScript, Local Sandbox App (Node.js) |
| **Study Hub Web** | Next.js 15, React 19, TypeScript, Tailwind CSS v4, Lucide Icons |
| **Auth & Cloud Data** | NextAuth v5 (Google OAuth), Neon Serverless Postgres, Upstash Redis, Nodemailer |

---

## 📦 Hướng dẫn cài đặt & Sử dụng

### 1. Cài đặt dependencies
```bash
npm install
npm --prefix study-hub install
```

### 2. Cấu hình biến môi trường cho Study Hub
Tạo file `study-hub/.env.local` từ mẫu `study-hub/.env.example` (điền thông tin Google OAuth, Neon Postgres và Upstash Redis nếu chạy chế độ lưu Cloud).

### 3. Các lệnh thường dùng
```bash
# Chạy toàn bộ bài test thực hành trong thư mục practice/
npm test

# Mở giao diện Playwright UI Mode trực quan
npm run test:ui

# Chạy smoke tests
npm run test:smoke

# Bật riêng ứng dụng thực hành Sandbox tại http://127.0.0.1:4173
npm run serve

# Bật trang web Study Hub (Next.js 15) tại http://127.0.0.1:4174
npm run hub

# Kiểm tra đồng bộ tài liệu gốc SDD
npm run docs:validate
```
