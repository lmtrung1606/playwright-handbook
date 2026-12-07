# AutoBase — Hệ Thống Học Định Nghĩa & Luyện Phỏng Vấn Automation Testing

Workspace này được thiết kế chuyên biệt để bạn **học sâu bản chất lý thuyết, nắm vững cách sử dụng thực tế và luyện phản xạ phỏng vấn** cho từng định nghĩa trong **Playwright & Modern Test Automation** (bám sát 71 bài học của AutoBase Handbook + bộ skill `PramodDutta/qaskills`).

---

## 1. Quy Trình Học 5 Bước Cho Mỗi Định Nghĩa (5-Step Mastery Loop)

Mỗi định nghĩa (`C01` → `C42` trong [STUDY_PROGRESS.md](./STUDY_PROGRESS.md)) đều đi qua đúng **5 bước tương tác**:

1. **Bước 1 — Bản chất & Mental Model:** Hiểu định nghĩa từ gốc (tại sao nó tồn tại, giải quyết nỗi đau gì của Manual QA / Selenium cũ, cơ chế ngầm bên dưới).
2. **Bước 2 — Cú pháp & Cách dùng thực tế:** Xem cú pháp chuẩn TypeScript, tham số thường dùng và kịch bản thực tế ngay trên ứng dụng local `sandbox-app`.
3. **Bước 3 — Anti-patterns & Bẫy phỏng vấn:** Bảng đối chiếu **ĐÚNG vs SAI** và phân biệt với các khái niệm dễ nhầm lẫn.
4. **Bước 4 — Hỏi xoáy nhanh (Interview Drill):** AI đóng vai Technical Interviewer hỏi 1–2 câu xoáy ngắn. **Bạn tự trả lời bằng lời của mình** → AI chấm điểm, sửa câu chữ và bổ sung keyword ăn điểm.
5. **Bước 5 — Thực hành Micro-Lab & Chấm code:** AI tạo một bài tập ngắn (~10–20 dòng) trong `practice/`. Bạn sửa/viết code, chạy test xanh → AI review theo chuẩn Clean Automation và đánh dấu `[x]` vào [STUDY_PROGRESS.md](./STUDY_PROGRESS.md).

---

## 2. Các Câu Lệnh Chat Để Bắt Đầu Học Hàng Ngày

Bạn chỉ cần nhắn trực tiếp trên khung chat các câu tự nhiên như:
- `"Bắt đầu học bài đầu tiên"` hoặc `"Học bài tiếp theo"` → Tự động xem [STUDY_PROGRESS.md](./STUDY_PROGRESS.md) và dạy định nghĩa tiếp theo chưa hoàn thành.
- `"Dạy mình định nghĩa C10"` hoặc `"Dạy mình về BrowserContext / storageState / page.route"` → Học ngay định nghĩa bạn muốn tra cứu.
- `"Chấm bài"` → Kiểm tra code bài tập bạn vừa làm trong `practice/`, chạy Playwright test và nhận xét chi tiết.
- `"Hỏi xoáy ôn tập Chặng 1"` → Chế độ Mock Interview kiểm tra phản xạ ngẫu nhiên các định nghĩa đã học.
- `"Xem tiến độ học"` → Thống kê số định nghĩa đã làm chủ và gợi ý mục tiêu tiếp theo.

---

## 3. Các Lệnh Chạy Playwright Sandbox Local

Ứng dụng thực hành (`sandbox-app/server.js`) tự động bật ở địa chỉ `http://127.0.0.1:4173` mỗi khi bạn chạy Playwright:

```powershell
# Chạy toàn bộ bài test trong thư mục practice/
npm test

# Mở giao diện Playwright UI Mode trực quan để xem từng bước & DOM snapshot
npm run test:ui

# Chạy bài test cụ thể ở chế độ mở trình duyệt
npx playwright test practice/01-fundamentals/01-demo-architecture.spec.ts --headed

# Chỉ bật riêng web app thực hành ở http://127.0.0.1:4173 để tự khám phá
npm run serve

# Bật trang web Sổ Tay Lý Thuyết & Report Cá Nhân (Next.js 15 + Tailwind CSS v4) ở http://127.0.0.1:4174
# (Mở được trên điện thoại cùng mạng Wi-Fi qua http://<LAN-IP>:4174 và sẵn sàng deploy Vercel!)
npm run hub

# Kiểm định đồng bộ 100% tài liệu gốc SDD (Docs as Single Source of Truth)
npm run docs:validate
```
