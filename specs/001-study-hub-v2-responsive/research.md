# Phase 0 Research & Curriculum Review (`001-study-hub-v2-responsive`)

## 1. Kết Quả Rà Soát & Tối Ưu Hóa Lộ Trình 42 Bài Học (Curriculum Audit)

Qua thực tế học viên làm bài `C01` và đối chiếu với đề phỏng vấn thực tế ở cấp độ **Junior → Middle → Senior QA Automation**, lộ trình v1 có 5 điểm bất hợp lý nhỏ đã được phát hiện và khắc phục triệt để trong v2:

| Vấn đề phát hiện ở Lộ trình v1 | Giải pháp tối ưu trong Lộ trình v2 (SSOT) | Lợi ích sư phạm |
| :--- | :--- | :--- |
| **1. Thiếu phân tầng mục tiêu phỏng vấn:** 42 bài xếp ngang nhau dễ gây cảm giác quá tải khi mục tiêu trước mắt là phỏng vấn **Junior**. | Gắn thuộc tính `level` chính thức cho từng bài: **`junior` (21 bài cốt lõi)**, **`middle` (14 bài nâng cao)**, **`senior` (7 bài kiến trúc & tình huống)**. | Học viên bấm 1 nút lọc **"🎯 Junior Core (21)"** là thấy ngay lộ trình tinh gọn nhất để đi phỏng vấn Junior tự tin. |
| **2. Thiếu TypeScript & Git thực chiến cho Junior:** `C03` chỉ nói về Event Loop khô khan; Chặng 6 chưa đề cập quy trình làm việc nhóm trên Git. | Mở rộng **`C03`** thành *"TypeScript thiết yếu, `async/await` & JS Event Loop cho QA"*; mở rộng **`C30`** thành *"Git Workflow cho QA & Chiến lược tách PR Smoke vs Scheduled Regression"*. | Bù đắp trọn vẹn 2 mảng câu hỏi phụ hay gặp nhất khi phỏng vấn Junior Automation. |
| **3. Thứ tự Chặng 2 hơi ngược:** Học `Filtering/Scoping` (`C08`) và `ElementHandle` (`C09`) trước cả khi học `Web-first Assertions` (`C10`). | Đưa **`Web-First Assertions vs Non-Retrying Checks`** lên ngay **`C08`** (sát sau `C07 — Locator Ladder & Strict Mode`), rồi mới sang `C09 — Filtering & Chaining`, đẩy `Locator vs ElementHandle` xuống `C13` (`middle`). | Đúng quy trình viết test tự nhiên: *Tìm phần tử (`C07`) → Kiểm chứng kết quả (`C08`) → Lọc phần tử phức tạp (`C09`)*. |
| **4. Thứ tự Chặng 3 & Chặng 5:** `storageState` nằm sau 3-layer fixtures phức tạp; `Flaky Triage` nằm sau `Sharding`. | Đưa **`C16 — Quản lý Xác thực với storageState`** lên ngay sau `POM` (`C14`) & `Fixtures` (`C15`); đưa **`C25 — Chẩn đoán & Xử lý Flaky Tests`** lên mở đầu Chặng 5. | Học viên Junior tiếp cận sớm 2 chủ đề thực dụng và hay bị hỏi nhất (`storageState` & `Flaky Tests`). |
| **5. 36/42 bài trên Web chưa có nội dung đọc trước:** `C07`–`C42` để `deepTheory: null`. | Biên soạn đầy đủ 100% `deepTheory` cho cả **42/42 bài** theo đúng chuẩn 4 bước dễ hiểu. | Học viên có thể mở điện thoại đọc trước bất kỳ bài nào mọi lúc mọi nơi ngay cả khi không ngồi trước máy tính chat với AI. |

---

## 2. Quyết Định Kiến Trúc Kỹ Thuật (Technical Decisions)

### Decision 1: Modular Zero-CORS Data Scripts (`study-hub/data/*.js`)
- **Decision:** Chia dữ liệu thành 4 file JS gọn gàng nạp qua thẻ `<script>` tuần tự (`curriculum-part1.js`, `curriculum-part2.js`, `practice-tools.js`, và file tổng hợp `study-data.js`).
- **Rationale:** Giữ cho từng file mã nguồn dưới ~700 dòng rất dễ bảo trì, đồng thời giữ nguyên đặc tính mở trực tiếp qua `file:///D:/AutoBase/study-hub/index.html` không bị trình duyệt chặn CORS như `fetch('*.json')` hay ES Modules `type="module"` trên `file://`.
- **Alternatives considered:** Dùng `fetch('./data.json')` (bị loại vì hỏng khi mở offline bằng `file://`); dùng 1 file `study-data.js` khổng lồ duy nhất (khó bảo trì khi đủ 42 bài chi tiết + Quiz + Cheat Sheet).

### Decision 2: Tự động sinh Ngân hàng Flashcards từ `lessons[].deepTheory.interviewQA`
- **Decision:** Thay vì viết trùng lặp mảng Flashcards riêng, `app.js` tự động trích xuất toàn bộ các cặp câu hỏi `interviewQA` + `keywords` từ 42 bài học trong `STUDY_HUB_DATA.lessons` để tạo thành bộ >45 thẻ Flashcards luôn khớp 100% với nội dung bài học.
- **Rationale:** Tuân thủ tuyệt đối nguyên tắc **Single Source of Truth** — sửa hoặc thêm câu hỏi phỏng vấn ở bài học là Flashcard tự động cập nhật theo, không bao giờ lệch dữ liệu.

### Decision 3: Kiến trúc Responsive 3 tầng & LAN Server (`0.0.0.0:4174`)
- **Decision:**
  - `>= 1200px` (Desktop): 3 cột (`Sidebar 300px` + `Reading Content` + `Right Sticky TOC 210px`).
  - `901px – 1199px` (Laptop nhỏ): 2 cột (`Sidebar 280px` + `Reading Content`).
  - `<= 900px` (Tablet & Mobile): 1 cột đọc tràn màn hình thoáng đãng + Nút mở **Slide-over Sidebar Drawer** + **Bottom Navigation Bar** cố định ở cạnh dưới màn hình điện thoại + `study-hub/serve.js` lắng nghe `0.0.0.0` và tự in địa chỉ IP Wi-Fi LAN ra màn hình console.
- **Rationale:** Thao tác bằng ngón cái trên điện thoại di động thuận tiện ở cạnh dưới màn hình hơn thanh tab nhỏ trên đỉnh; lắng nghe `0.0.0.0` cho phép điện thoại thật cùng mạng Wi-Fi truy cập ngay mà không cần cài thêm công cụ tunnel.

### Decision 4: Script Kiểm Định Đồng Bộ Docs-as-SSOT (`scripts/validate-docs-sync.js`)
- **Decision:** Xây dựng script Node.js không phụ thuộc thư viện ngoài (`npm run docs:validate`) đọc trực tiếp `STUDY_PROGRESS.md`, `concept-catalog.md` và nạp `study-hub/data/*.js` trong sandbox `vm` để đối chiếu từng mã `C01`–`C42`, tiêu đề, số lượng phân tầng (`21 junior / 14 middle / 7 senior`), trạng thái hoàn thành và độ phủ `deepTheory` + `quizChallenges` + `cheatSheet`.
- **Rationale:** Biến quy tắc "Lấy Doc làm Source of Truth" thành cổng kiểm định tự động chạy trong <0.5 giây.
