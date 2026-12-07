# AutoBase Project Constitution

## Core Principles

### I. Docs as Single Source of Truth (SSOT)
- Toàn bộ lộ trình học, cấu trúc kiến thức, yêu cầu tính năng và thiết kế giao diện của AutoBase **PHẢI (MUST)** bắt nguồn từ hệ thống tài liệu đặc tả trong `specs/` và `STUDY_PROGRESS.md` trước khi viết hoặc sửa mã nguồn ứng dụng.
- Dữ liệu hiển thị trên Web (`study-hub/data/`) **PHẢI (MUST)** đồng bộ 1:1 về mã bài học (`C01`–`C42`), tiêu đề, phân chặng, cấp độ phỏng vấn (`junior` | `middle` | `senior`) và trạng thái hoàn thành với `STUDY_PROGRESS.md` và `.agents/skills/autobase-concept-tutor/references/concept-catalog.md`.
- Dự án **PHẢI (MUST)** duy trì công cụ kiểm tra tự động (`npm run docs:validate`) để phát hiện ngay mọi sai lệch giữa tài liệu Markdown gốc và kho dữ liệu Web.

### II. Pedagogical Progression & Tiered Interview Readiness
- Thứ tự các bài học **PHẢI (MUST)** tuân thủ nguyên tắc sư phạm *"Học khái niệm nền trước khi dùng trong bài tập sau"* (không bắt học viên dùng kỹ thuật chưa học mà không có hướng dẫn, và ưu tiên kỹ năng thực chiến viết test ngay từ đầu).
- Mọi bài học **PHẢI (MUST)** được gắn nhãn cấp độ phỏng vấn rõ ràng:
  - `junior` (**Junior Core — 21 bài bắt buộc**): Đủ nền tảng cốt lõi để tự tin vượt qua phỏng vấn Junior QA Automation.
  - `middle` (**Middle Expansion — 14 bài mở rộng**): Thiết kế framework bền vững, mocking, song song hóa, visual & a11y.
  - `senior` (**Senior & Architecture — 7 bài chuyên sâu**): ESLint governance, CI enterprise, quản trị AI tests & xử lý tình huống C-P-I-A-R.
- Ngôn ngữ giảng dạy **PHẢI (MUST)** dùng tiếng Việt tự nhiên, dễ hiểu thông qua ví dụ liên tưởng, đồng thời giữ nguyên 100% thuật ngữ chuyên ngành & API Playwright bằng tiếng Anh.

### III. Mobile-First & Study-Anywhere Experience
- Trang web `study-hub/` **PHẢI (MUST)** hiển thị chuẩn xác và thao tác mượt bằng 1 tay trên điện thoại di động (`360px–430px`), máy tính bảng (`768px–1024px`) và máy tính (`1280px+`).
- Tuyệt đối **KHÔNG ĐƯỢC (MUST NOT)** xảy ra lỗi tràn khung ngang (`horizontal page overflow`) ở bất kỳ màn hình nào; riêng khối mã nguồn (`pre.code-block`) và bảng dữ liệu được phép cuộn ngang nội bộ mượt mà.
- Kiến trúc giao diện Web của `study-hub/` **PHẢI (MUST)** xây dựng trên nền tảng **Next.js (App Router, TypeScript) + Tailwind CSS**, hỗ trợ chạy dev/production qua mạng nội bộ Wi-Fi LAN (`http://<LAN-IP>:4174` để mở trên điện thoại thật) cũng như sẵn sàng deploy lên Vercel, đồng thời không xảy ra hiện tượng chồng lấn phần tử (`bounding-box overlap`) trên thanh điều hướng di động (kiểm định ở khung nhìn iPhone 16 `393x852` và Mobile nhỏ `360px`).

### IV. Active Recall Over Passive Reading
- Hệ thống **PHẢI (MUST)** hỗ trợ trọn vẹn vòng lặp ghi nhớ chủ động:
  1. Đọc hiểu sâu (Sổ tay lý thuyết 4 bước đầy đủ cho cả 42 bài + tô màu code + mục lục bài đọc).
  2. Phản xạ nói (Flashcards lật thẻ tự đánh giá mức độ nhớ lưu bền trên thiết bị).
  3. Phản xạ bắt lỗi code (Quiz trắc nghiệm & *Spot the Flaky Bug*).
  4. Tra cứu cấp tốc trước giờ phỏng vấn (Cheat Sheet 1 trang + bộ lọc theo cấp độ `Junior Core`).
  5. Thực hành viết code thật trên `sandbox-app` được chấm tự động bằng Playwright.

### V. Automated Verification via Playwright
- Mọi thay đổi trên `study-hub/` và `sandbox-app/` **PHẢI (MUST)** vượt qua cả kiểm định đồng bộ tài liệu (`npm run docs:validate`) lẫn bộ kiểm thử tự động Playwright (`npm test`), bao gồm kịch bản kiểm thử giao diện Desktop và Mobile Viewport.

## Governance

- **Quy trình sửa đổi (Amendment Procedure):** Mọi thay đổi lớn về lộ trình bài học hoặc kiến trúc Study Hub phải cập nhật vào `specs/<feature>/` (`spec.md` → `plan.md` → `tasks.md`) trước khi thực thi.
- **Chính sách phiên bản (Versioning Policy):** Áp dụng Semantic Versioning (`MAJOR.MINOR.PATCH`) cho Constitution và cấu trúc dữ liệu SSOT.
- **Kiểm tra tuân thủ (Compliance Review):** Trước khi kết thúc bất kỳ đợt nâng cấp nào, Agent bắt buộc chạy `npm run docs:validate` và `npx playwright test` để chứng minh hệ thống khớp 100% với đặc tả.

**Version**: 1.1.0 | **Ratified**: 2026-12-07 | **Last Amended**: 2026-12-07
