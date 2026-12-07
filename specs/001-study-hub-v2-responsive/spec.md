# Feature Specification: AutoBase Study Hub v2 — SDD Curriculum Optimization, Active Recall & Study-Anywhere Responsive UX

**Feature Directory**: `specs/001-study-hub-v2-responsive`
**Created**: 2026-12-07
**Status**: Approved for Planning & Implementation
**Source of Truth Policy**: Governed by `.specify/memory/constitution.md` (v1.0.0)

---

## 1. Overview & Problem Statement

Người học đang ôn tập chuyển đổi lên vị trí **QA Automation Engineer (mục tiêu trước mắt: Junior vững chắc, có lộ trình tiến lên Middle/Senior)**. Phiên bản đầu tiên của `study-hub` đã có giao diện lấy cảm hứng từ `playwright.dev`, nhưng qua rà soát thực tế còn tồn tại 4 khoảng trống lớn cần giải quyết đồng bộ theo quy trình **Spec-Driven Development (SDD)**:

1. **Thứ tự lộ trình 42 bài cần tối ưu lại về mặt sư phạm & phân cấp mục tiêu:** Chưa tách nhãn rõ đâu là nhóm bài bắt buộc cho **Junior Core** so với **Middle/Senior**; một số bài nền tảng (như `Web-first Assertions`, `storageState`, `Flaky Triage`, `TypeScript cơ bản`, `Git Workflow cho QA`) cần được sắp xếp đúng điểm rơi để học viên không bị hẫng khi làm bài tập thực hành.
2. **Nội dung lý thuyết trên Web chưa đầy đủ cho toàn bộ lộ trình:** Mới có 6/42 bài có nội dung chi tiết, gây bất tiện khi người học muốn đọc trước trên điện thoại hoặc ôn tập độc lập ngoài khung chat.
3. **Thiếu công cụ ôn luyện phản xạ phỏng vấn chủ động:** Chưa có chế độ **Flashcards lật thẻ**, **Quiz soi lỗi code (`Spot the Flaky Bug`)**, **Cheat Sheet 1 trang**, tô màu cú pháp code, mục lục bài viết và ô ghi chú cá nhân.
4. **Chưa tối ưu trải nghiệm học mọi lúc mọi nơi (Mobile/Tablet Responsive & LAN Sync):** Trên màn hình điện thoại hẹp, thanh điều hướng nhiều tab dễ bị chật, danh sách 42 bài chiếm chỗ phần nội dung đọc nếu không biến thành ngăn kéo trượt (slide-over drawer), và cần hỗ trợ truy cập qua Wi-Fi nội bộ + sao lưu tiến độ cá nhân.

---

## 2. User Scenarios & Testing

### User Story 1 — Lộ Trình Phân Cấp Rõ Ràng & Đọc Trọn Bộ 42 Bài Lý Thuyết Dễ Hiểu (Priority: P1)

Là người đang chuẩn bị phỏng vấn Automation (ưu tiên đỗ Junior trước rồi nâng dần lên Middle/Senior), tôi muốn lộ trình 42 bài được sắp xếp hợp lý không nhảy cóc, có bộ lọc riêng cho **"🎯 Trọng tâm Junior (21 bài)"** và **cả 42 bài đều có sẵn nội dung lý thuyết chi tiết, code được tô màu dễ đọc kèm mục lục bài viết**, để tôi có thể tự đọc hiểu sâu bất cứ bài nào mọi lúc.

**Independent Test**: Mở trang Sổ Tay Lý Thuyết, lọc theo cấp độ `🎯 Junior (21)`, bấm vào bất kỳ bài nào từ `C01` đến `C42` (kể cả các chặng 2–7) đều hiển thị đầy đủ 4 bước lý thuyết chi tiết, code có tô màu cú pháp và mục lục bên phải nhảy đúng vị trí.

**Acceptance Scenarios**:
1. **Given** người dùng mở trang Sổ Tay Lý Thuyết, **When** bấm bộ lọc cấp độ `🎯 Junior`, **Then** danh sách chỉ hiển thị đúng 21 bài cốt lõi dành cho phỏng vấn Junior kèm tiến độ hoàn thành riêng của nhóm Junior.
2. **Given** người dùng chọn bất kỳ bài học nào từ `C01` đến `C42`, **When** nội dung bài học tải lên, **Then** bài học luôn có đầy đủ *Ví dụ liên tưởng & Bản chất*, *Code mẫu tô màu cú pháp*, *Đối chiếu Đúng vs Sai* và *Câu hỏi phỏng vấn mẫu* (không còn bài nào bị trống nội dung lý thuyết).
3. **Given** người dùng đang đọc một bài lý thuyết dài trên màn hình lớn, **When** nhìn sang cột phải *"Trên trang này"* và bấm vào một mục, **Then** trang cuộn mượt tới đúng phần đó; hoặc bấm nút *"Copy lệnh học với AI"* sẽ chép sẵn câu lệnh chuẩn để dán vào khung chat.

---

### User Story 2 — Học Mọi Lúc Mọi Nơi Trên Điện Thoại, Tablet & Laptop (Priority: P1)

Là người bận rộn muốn tranh thủ đọc lý thuyết, lật Flashcard hoặc làm Quiz ngay trên điện thoại lúc di chuyển hoặc nằm nghỉ, tôi muốn giao diện tự động thích ứng mượt mà trên màn hình nhỏ (có nút mở menu danh sách bài học dạng ngăn kéo trượt, thanh điều hướng đáy tiện bấm ngón cái, không bị tràn ngang chữ) và có thể mở trực tiếp từ điện thoại qua cùng mạng Wi-Fi cũng như xuất/nhập ghi chú cá nhân.

**Independent Test**: Kiểm tra trên khung nhìn điện thoại (`375x812`) và máy tính bảng (`768x1024`): không có thanh cuộn ngang toàn trang, bấm nút Danh mục mở/đóng mượt ngăn kéo chọn bài, thanh tab đáy chuyển đổi trơn tru giữa các chế độ học.

**Acceptance Scenarios**:
1. **Given** người dùng mở trang web trên màn hình điện thoại (`<= 768px`), **When** đọc bài học, **Then** cột danh sách bài bên trái tự động ẩn gọn vào ngăn kéo trượt (Drawer) mở bằng nút nổi/nút góc trên, dành trọn 100% chiều ngang cho chữ dễ đọc và không phát sinh cuộn ngang ngoài ý muốn.
2. **Given** người dùng mở ngăn kéo danh sách bài học trên điện thoại, **When** chạm chọn một bài học khác, **Then** ngăn kéo tự động đóng lại và cuộn lên đầu bài mới ngay lập tức.
3. **Given** người dùng bật server Study Hub trên máy tính, **When** terminal hiển thị địa chỉ mạng nội bộ (LAN URL), **Then** điện thoại cùng mạng Wi-Fi có thể truy cập đọc bài và dùng nút *Sao lưu / Khôi phục dữ liệu cá nhân (JSON)* để đồng bộ ghi chú & trạng thái Flashcard.

---

### User Story 3 — Luyện Phản Xạ Phỏng Vấn Bằng Flashcards Lật Thẻ & Quiz Soi Bug Code (Priority: P2)

Là ứng viên chuẩn bị bước vào phỏng vấn, tôi muốn có chế độ **Flashcards lật thẻ** để tập trả lời miệng thành tiếng và chế độ **Quiz / Soi Bug Code (`Spot the Flaky Bug`)** để luyện mắt nhìn ra lỗi tiềm ẩn trong đoạn code Playwright ngắn, giúp tôi chuyển từ "đọc hiểu thụ động" sang "phản xạ trả lời tức thì".

**Independent Test**: Chuyển sang tab *Luyện Phản Xạ (Flashcards & Quiz)*, lật thẻ Flashcard, đánh giá mức độ thuộc (`Chưa thuộc / Ngập ngừng / Đã thuộc`) thấy bộ đếm lưu lại sau khi tải lại trang; làm thử câu hỏi Quiz soi bug code nhận ngay giải thích đúng/sai.

**Acceptance Scenarios**:
1. **Given** người dùng ở chế độ Flashcards, **When** chạm vào thẻ (hoặc nhấn phím `Space`), **Then** thẻ lật sang mặt sau hiển thị *Từ khóa tiếng Anh cốt lõi* + *Câu trả lời mẫu ngắn gọn*, và cho phép chọn 1 trong 3 mức độ nhớ (`🔴 Cần ôn lại`, `🟡 Tạm nhớ`, `🟢 Đã thuộc`) lưu bền trên trình duyệt.
2. **Given** người dùng đã đánh dấu một số thẻ là `🔴 Cần ôn lại`, **When** bật bộ lọc *"Chỉ ôn thẻ chưa thuộc"*, **Then** bộ bài chỉ rút ra những thẻ cần củng cố (Spaced Repetition).
3. **Given** người dùng chuyển sang mục *Quiz & Soi Bug Code*, **When** chọn một đáp án cho đoạn code chứa bẫy Playwright, **Then** hệ thống báo ngay Đúng/Sai kèm lời giải thích nguyên lý kỹ thuật và thống kê tổng điểm.

---

### User Story 4 — Tra Cứu Siêu Tốc Trước Giờ Phỏng Vấn Với Cheat Sheet & Ghi Chú Riêng (Priority: P2)

Là ứng viên chỉ còn 15–30 phút trước buổi phỏng vấn hoặc đang làm bài test live-coding, tôi muốn có một trang **Cheat Sheet cô đọng** gom toàn bộ cú pháp quan trọng nhất trên 1 mặt trang (có tìm kiếm & copy nhanh) cùng khả năng tự ghi chú câu chữ riêng dưới mỗi bài học.

**Independent Test**: Mở tab *Cheat Sheet*, gõ từ khóa lọc (ví dụ `iframe` hoặc `403`), thấy ngay cú pháp chuẩn và bấm Copy thành công; quay lại một bài học gõ ghi chú riêng, F5 tải lại trang vẫn giữ nguyên ghi chú.

**Acceptance Scenarios**:
1. **Given** người dùng mở tab *Cheat Sheet*, **When** lọc theo nhóm hoặc gõ từ khóa vào ô tìm kiếm nhanh, **Then** các thẻ cú pháp khớp nội dung hiển thị tức thì kèm nút chép code 1 chạm.
2. **Given** người dùng đang xem một bài học bất kỳ, **When** nhập nội dung vào ô *"📝 Ghi chú riêng của tôi"* hoặc bấm nút `⭐ Đánh dấu quan trọng`, **Then** dữ liệu được tự động lưu vào trình duyệt và lọc lại được ngay từ danh sách bài học.

---

### User Story 5 — Đảm Bảo Tài Liệu Là Nguồn Chân Lý Duy Nhất (Docs-as-SSOT Governance) (Priority: P1)

Là chủ sở hữu workspace học tập theo chuẩn SDD, tôi muốn toàn bộ danh mục 42 bài học trong `STUDY_PROGRESS.md`, từ điển gia sư `concept-catalog.md` và dữ liệu hiển thị trên trang web luôn khớp nhau tuyệt đối thông qua công cụ kiểm tra tự động.

**Independent Test**: Chạy lệnh kiểm định tài liệu từ terminal thấy báo cáo đối chiếu thành công 42/42 mã bài, tiêu đề, phân cấp và trạng thái hoàn thành không có bất kỳ lệch lạc nào.

**Acceptance Scenarios**:
1. **Given** hệ thống tài liệu và dữ liệu web đã cập nhật theo lộ trình mới, **When** chạy lệnh kiểm tra đồng bộ tài liệu, **Then** hệ thống xác nhận 100% các mã `C01`–`C42`, trạng thái tiến độ và cấu trúc dữ liệu hợp lệ, hoặc báo lỗi chỉ rõ dòng bị lệch nếu có.

---

### Edge Cases
- **Mở trực tiếp qua giao thức `file://` không có mạng Internet:** Toàn bộ dữ liệu bài học, Flashcards, Quiz, Cheat Sheet vẫn phải hiển thị đầy đủ 100% không phụ thuộc `fetch()` bị chặn CORS; nếu font online không tải được sẽ tự động rơi về bộ font hệ thống tiếng Việt sạch đẹp (`Segoe UI` / `system-ui`).
- **Đoạn code dài trên màn hình điện thoại hẹp (`360px`):** Khung code cuộn ngang độc lập bên trong thẻ, tuyệt đối không đẩy giãn chiều rộng của trang làm vỡ bố cục chữ bên ngoài.
- **Xóa nhầm hoặc chuyển đổi thiết bị:** Chức năng Xuất/Nhập file JSON tiến độ cá nhân phải kiểm tra định dạng hợp lệ trước khi nạp để không làm hỏng giao diện nếu người dùng chọn nhầm file.

---

## 3. Functional Requirements

- **FR-001 (Curriculum Optimization & Tiering)**: Hệ thống PHẢI sắp xếp lại lộ trình 42 định nghĩa (`C01`–`C42`) theo trình tự sư phạm mượt mà (bảo toàn kết quả Mastered của `C01`), bổ sung nội dung TypeScript thực chiến cho QA ở `C03` và Git Workflow cho QA ở `C30`, đồng thời gắn thuộc tính cấp độ phỏng vấn (`junior` = 21 bài, `middle` = 14 bài, `senior` = 7 bài) cho toàn bộ 42 bài.
- **FR-002 (100% Deep Theory Coverage)**: Cả 42 bài từ `C01` đến `C42` PHẢI có đầy đủ nội dung lý thuyết chi tiết 4 phần (*Mental Model & Cơ chế*, *Code mẫu thực tế*, *Đối chiếu Đúng/Sai*, *Câu hỏi phỏng vấn mẫu*) để đọc độc lập mọi lúc.
- **FR-003 (Level & Bookmark Filtering)**: Thanh danh mục PHẢI cho phép lọc kết hợp theo Trạng thái học (`Tất cả`, `Mastered`, `Đang học`, `Chưa học`), theo Cấp độ mục tiêu (`Tất cả cấp độ`, `🎯 Junior Core`, `⚡ Middle`, `🧠 Senior`), và lọc các bài đã gắn dấu `⭐ Đánh dấu`.
- **FR-004 (Syntax Highlighting & On-This-Page TOC)**: Các khối code TypeScript/CLI PHẢI được tô màu cú pháp tự động dễ nhìn trên cả nền Sáng/Tối; màn hình Desktop rộng (`>= 1200px`) PHẢI hiển thị mục lục neo *"Trên trang này"* ở cột phải.
- **FR-005 (Quick Keyboard Shortcuts & AI Prompt Copy)**: Hỗ trợ phím tắt `/` hoặc `Ctrl+K` để nhảy vào ô tìm kiếm, phím `Alt+←` / `Alt+→` (hoặc nút điều hướng) để qua bài, và nút 1-click copy câu lệnh học/ôn tập bài hiện tại sang khung chat AI.
- **FR-006 (Personal Notes & Starred Lessons)**: Mỗi bài học PHẢI có khu vực *"📝 Ghi chú riêng của tôi"* (lưu tức thì vào `localStorage`) và nút gắn ngôi sao `⭐` đánh dấu bài cần chú ý.
- **FR-007 (Interactive Flashcards with SRS Rating)**: Cung cấp chế độ Flashcards trích xuất từ toàn bộ ngân hàng câu hỏi phỏng vấn của 42 bài, hỗ trợ lật thẻ, lọc theo Chặng / Cấp độ `Junior` / Trạng thái nhớ (`Cần ôn lại`, `Tạm nhớ`, `Đã thuộc`) và lưu lịch sử đánh giá vào `localStorage`.
- **FR-008 (Interactive Quiz & Spot-the-Bug Challenges)**: Cung cấp bộ ít nhất 18 câu hỏi trắc nghiệm & *"Soi Bug Code Playwright"* phủ đều các lỗi kinh điển (Strict mode, quên `await`, `isVisible()` vs `toBeVisible()`, `forEach(async)`, `401` vs `403`, thứ tự `waitForResponse`, `storageState`, CI `if: always()`), chấm điểm và giải thích ngay tại chỗ.
- **FR-009 (1-Page Searchable Cheat Sheet)**: Cung cấp tab Cheat Sheet phân nhóm rõ ràng với ô lọc từ khóa tức thì và nút chép nhanh từng đoạn cú pháp.
- **FR-010 (Mobile-First Responsive Layout & Slide-over Drawer)**: Ở màn hình `<= 900px`, danh sách bài học PHẢI chuyển thành ngăn kéo trượt (Slide-over Drawer) có lớp nền mờ (backdrop), nút mở danh mục rõ ràng và thanh điều hướng đáy (Bottom Navigation Bar) với vùng chạm tối thiểu `44px`.
- **FR-011 (LAN Study Server & Backup Export/Import)**: Server Study Hub PHẢI hỗ trợ lắng nghe kết nối mạng nội bộ Wi-Fi LAN (khi bật cờ hoặc mặc định in hướng dẫn LAN IP) và giao diện Report PHẢI có nút Xuất / Nhập file JSON dữ liệu tự học cá nhân.
- **FR-012 (Docs-as-SSOT Validator)**: Cung cấp script kiểm định tự động đối chiếu sự đồng bộ 100% giữa `STUDY_PROGRESS.md`, `concept-catalog.md` và dữ liệu của `study-hub`.

---

## 4. Key Entities

- **Stage (`Chặng học`)**: Gom nhóm các bài học theo chủ đề lớn (`01` → `07`).
- **Lesson (`Bài định nghĩa C01..C42`)**: Đơn vị kiến thức chuẩn gồm mã bài, tiêu đề, cấp độ phỏng vấn (`junior` | `middle` | `senior`), trạng thái làm chủ, từ khóa tiếng Anh, nội dung lý thuyết 4 bước (`DeepTheory`) và báo cáo kết quả thực hành (`MyReport`).
- **QuizChallenge (`Câu đố Soi Bug / Trắc nghiệm`)**: Gồm chủ đề, cấp độ, câu hỏi, đoạn code đính kèm (nếu có), 4 lựa chọn, đáp án đúng và giải thích bản chất.
- **CheatSheetSection (`Nhóm tra cứu nhanh`)**: Gom các mẫu cú pháp ngắn gọn (`label`, `code`, `note`) phục vụ ôn gấp.
- **LearnerLocalState (`Dữ liệu cá nhân trên trình duyệt`)**: Lưu trữ các bài gắn sao `⭐`, ghi chú tay từng bài, mức độ thuộc từng Flashcard và điểm cao nhất phần Quiz, hỗ trợ xuất/nhập JSON.

---

## 5. Success Criteria

- **SC-001 (100% Content Readiness)**: Toàn bộ 42/42 định nghĩa hiển thị đầy đủ lý thuyết 4 bước (0 bài bị trống nội dung), trong đó nhóm `Junior Core` được tách lọc rõ ràng với đúng 21 bài trọng tâm.
- **SC-002 (Zero Horizontal Overflow Across Devices)**: Khi kiểm thử tự động trên 3 kích thước khung nhìn chuẩn (`375x812` Mobile, `768x1024` Tablet, `1440x900` Desktop), chiều rộng cuộn của trang (`documentElement.scrollWidth`) luôn bằng hoặc nhỏ hơn chiều rộng khung nhìn (`innerWidth`).
- **SC-003 (Fast Lookup Time)**: Người học có thể tìm thấy bất kỳ cú pháp Playwright cốt lõi nào trong dưới 5 giây thông qua phím tắt tìm kiếm hoặc trang Cheat Sheet.
- **SC-004 (Active Recall Coverage)**: Hệ thống cung cấp tối thiểu 45 thẻ Flashcards phỏng vấn và 18 bài tập Quiz/Soi Bug Code hoạt động mượt cả khi offline.
- **SC-005 (100% SSOT Consistency)**: Công cụ kiểm định tài liệu xác nhận 0 sai lệch giữa `STUDY_PROGRESS.md`, `concept-catalog.md` và dữ liệu Web, đồng thời toàn bộ bài kiểm thử tự động Playwright đều chạy PASS xanh.
