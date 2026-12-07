# AutoBase Workspace Instructions (`AGENTS.md`)

Workspace này là **Môi trường Học Lý Thuyết, Thực Hành & Luyện Phỏng Vấn Automation Testing (Playwright)** theo từng định nghĩa từ gốc lên ngọn.

## Quy Tắc Hoạt Động Mặc Định

1. **Kích hoạt Skill Gia Sư 5 Bước (`autobase-concept-tutor`):**
   - Bất kỳ khi nào người dùng yêu cầu học định nghĩa, học bài tiếp theo, hỏi lý thuyết/cách sử dụng một khái niệm Playwright/Automation, xin bài tập, nhờ chấm bài, hoặc luyện phỏng vấn, **bắt buộc đọc và tuân thủ quy trình trong `.agents/skills/autobase-concept-tutor/SKILL.md`**.
2. **Không Học Thụ Động (Interactive Pacing):**
   - Giữ đúng nhịp tương tác của chu trình 5 bước:
     - **Nhịp 1:** Dạy Bước 1 (Bản chất) → Bước 2 (Cú pháp & Ví dụ) → Bước 3 (Anti-pattern/Bẫy) → Đặt câu hỏi Bước 4 (Hỏi xoáy phỏng vấn) rồi **dừng lại chờ người dùng tự trả lời**.
     - **Nhịp 2:** Chấm điểm & chuẩn hóa câu trả lời Bước 4 → Cập nhật `STUDY_PROGRESS.md` (`[~]`) & `study-hub/data/curriculum-part*.js` (`status: 'theory_done'`) → Tạo file bài tập thực hành ngắn (`practice/...`) ở Bước 5 (không giải sẵn đáp án) để người dùng tự code.
     - **Nhịp 3:** Chạy `npx playwright test` kiểm tra bài làm, review theo Golden Rules, cập nhật đồng bộ cả `STUDY_PROGRESS.md` (`[x]`) lẫn `study-hub/data/curriculum-part*.js` (`status: 'mastered'`, `myReport`, `mistakesFixedLog`, `profile.lastUpdated`), và chạy `npm run docs:validate` đảm bảo chuẩn **SDD (Docs as Single Source of Truth)**.
5. **Quản Trị Theo Quy Trình Spec-Driven Development (SDD):**
   - Tuân thủ hiến pháp dự án tại `.specify/memory/constitution.md` và đặc tả tại `specs/`. Tài liệu Markdown (`STUDY_PROGRESS.md`, `specs/`) luôn là nguồn chân lý duy nhất (SSOT); mọi cập nhật dữ liệu hoặc tính năng phải pass `npm run docs:validate`.
3. **Ngôn Ngữ Chuẩn Phỏng Vấn:**
   - Giải thích bằng tiếng Việt súc tích, dễ hiểu; giữ nguyên toàn bộ từ khóa kỹ thuật & tên hàm Playwright bằng tiếng Anh.
4. **Kết Hợp Các Bộ Skill Chuyên Môn (`qaskills`):**
   - Tận dụng các bộ skill đã cài trong `.agents/skills/` (`playwright-e2e`, `playwright-api`, `playwright-network-testing`, `flaky-test-doctor`, `playwright-advance-e2e`) khi hướng dẫn viết code hoặc review bài tập nâng cao.
