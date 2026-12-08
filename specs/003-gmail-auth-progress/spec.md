# Feature Specification: Gmail Authentication, Admin Approval Gate & Per-User Cloud Progress

**Feature Branch**: `003-gmail-auth-progress`  
**Created**: 2026-12-07  
**Status**: Approved for Implementation  
**Architecture**: Next.js 15 App Router + Auth.js v5 (Google OAuth) + Neon Serverless Postgres (`ph_users` & `ph_progress` JSONB) + Gmail SMTP / Resend Notification

---

## 1. Mục Tiêu Nghiệp Vụ (Problem & Value)

1. **Cho xem thử Bài C01 (Portfolio-friendly Teaser) & Khóa nội dung chuyên sâu:**
   - Khách chưa đăng nhập (hoặc chưa được duyệt) có thể đọc trọn vẹn **Bài C01** để trải nghiệm chất lượng của **Playwright Handbook**.
   - Toàn bộ bài từ **C02 đến C42**, cùng các chế độ **Luyện Phản Xạ**, **Cheat Sheet**, **Tiến Độ**, **Sổ Tay Lỗi**, **Ghi chú cá nhân** và **Đánh dấu hoàn thành bài học** đều yêu cầu đăng nhập Gmail và được Admin (`trungminh203@gmail.com`) phê duyệt.
2. **Phê duyệt truy cập an toàn qua Email (`trungminh203@gmail.com`) & Tab Quản trị:**
   - Người dùng đăng nhập Google lần đầu sẽ nhập lời nhắn giới thiệu ngắn (tùy chọn) và bấm **Gửi yêu cầu phê duyệt**.
   - Hệ thống chống spam (tối đa 1 email/24h cho mỗi Gmail `pending`) và gửi email thông báo tới `trungminh203@gmail.com` kèm đường dẫn xác nhận ký bằng `HMAC-SHA256`.
   - Trang xác nhận `/admin/approve` chỉ hiển thị thông tin ở `GET` và chỉ thực thi duyệt ở `POST` để chặn lỗi trình quét virus email tự động click link.
3. **Đánh dấu hoàn thành bài học & Đồng bộ tiến trình theo Gmail:**
   - Người dùng đã được duyệt có thể bấm **Đánh dấu hoàn thành bài học** (hoặc bỏ đánh dấu để ôn lại) sau khi tự kiểm tra câu hỏi phỏng vấn Bước 4.
   - Toàn bộ tiến trình (`completedLessons`, `bookmarks`, `notes`, `flashcardRatings`, `quizAnswers`, `lastLessonId`) được đồng bộ tự động theo Gmail trên **Upstash Redis**, học liền mạch giữa máy tính và điện thoại.

---

## 2. Yêu Cầu Chức Năng (Functional Requirements)

- **FR-301 (Google OAuth Sign-In — Zero Third-Party Branding):** Sử dụng `Auth.js` v5 (`next-auth@beta`) với Google OAuth Provider chính chủ và phiên `JWT` không cần SQL database. Giao diện nút đăng nhập mang phong cách tối giản đồng bộ 100% với Playwright Handbook (`lucide-react` + SVG logo Google chuẩn, 0% emoji).
- **FR-302 (Super Admin Auto-Approval):** Địa chỉ `trungminh203@gmail.com` luôn có vai trò `admin` và trạng thái `approved` tự động ngay khi đăng nhập, đồng thời mở khóa tab **Quản trị** trên thanh điều hướng.
- **FR-303 (Teaser C01 & Access Gate):**
  - Khách (`guest`) hoặc tài khoản chưa `approved` đọc được toàn bộ nội dung lý thuyết **Bài C01**.
  - Khi bấm vào `C02`–`C42` (hiển thị icon `Lock` ở Sidebar) hoặc chuyển sang tab `Luyện Phản Xạ`, `Cheat Sheet`, `Tiến Độ`, `Sổ Tay Lỗi`, hệ thống hiển thị thẻ **Access Gate** tương ứng với trạng thái hiện tại (`guest` → `unrequested` → `pending` → `revoked`).
- **FR-304 (Anti-Spam Access Request & Email Notification):**
  - `POST /api/access/request` nhận lời nhắn ngắn (`note <= 200` ký tự), chuyển trạng thái user sang `pending`, lưu vào Upstash Redis và gửi email tới `trungminh203@gmail.com`.
  - Áp dụng Idempotency: nếu user đang `pending` và đã gửi mail trong vòng 24 giờ, không gửi email trùng lặp.
- **FR-305 (Scanner-Safe Approval Page & Admin Panel):**
  - Link trong email dẫn tới `/admin/approve?email=<email>&token=<hmac>`.
  - `GET /admin/approve` chỉ hiển thị thông tin người xin quyền; chỉ khi bấm nút xác nhận (`POST /api/admin/approve`) với `HMAC` hợp lệ hoặc phiên đăng nhập `trungminh203@gmail.com` thì mới cập nhật `status = 'approved' | 'rejected' | 'revoked'`.
  - Tab **Quản trị** trên web cho phép Admin xem danh sách học viên, tiến độ `X/42` bài, phê duyệt, thu hồi quyền tạm thời (`Revoke`), hoặc **xóa vĩnh viễn tài khoản & tiến trình học (`DELETE /api/admin/users`)** với bước xác nhận 2 chạm an toàn (chặn tự xóa nhầm tài khoản Super Admin).
- **FR-306 (Self-Paced Lesson Completion & Cloud Progress Sync):**
  - Học viên đã `approved` có nút **Đánh dấu hoàn thành bài học** ở đầu bài và cuối Bước 4 (kèm dòng nhắc tự kiểm tra câu hỏi phỏng vấn Bước 4).
  - Với riêng Admin (`trungminh203@gmail.com`), các bài đã `mastered` từ thực hành code trong `STUDY_PROGRESS.md` được gộp thông minh (merge) với danh sách `completedLessons` trên Cloud.
  - Tự động migrate dữ liệu `localStorage` sẵn có lên Cloud ngay lần đăng nhập đã duyệt đầu tiên và đồng bộ ngầm qua `PUT /api/progress`.

---

## 3. Mô Hình Dữ Liệu Key-Value (Upstash Redis)

- `ph:users:index` (`Set<string>`): Danh sách email đã từng đăng nhập.
- `ph:user:<email>` (`JSON`):
  ```json
  {
    "email": "learner@gmail.com",
    "name": "Nguyen Van A",
    "image": "https://...",
    "role": "admin | learner",
    "status": "unrequested | pending | approved | rejected | revoked",
    "note": "Mình là Nam team QA xin vào ôn phỏng vấn",
    "requestedAt": "2026-12-07T10:00:00.000Z",
    "lastEmailSentAt": "2026-12-07T10:00:00.000Z",
    "reviewedAt": "2026-12-07T10:05:00.000Z",
    "updatedAt": "2026-12-07T10:05:00.000Z"
  }
  ```
- `ph:progress:<email>` (`JSON`):
  ```json
  {
    "completedLessons": ["C01", "C02"],
    "bookmarks": ["C02"],
    "notes": { "C01": "1 test = 1 behavior" },
    "flashcardRatings": { "C01-Q1": "easy" },
    "quizAnswers": { "Q01": { "selectedIndex": 0, "correct": true } },
    "lastLessonId": "C02",
    "updatedAt": "2026-12-07T10:15:00.000Z"
  }
  ```

---

## 4. Tiêu Chí Nghiệm Thu Tự Động (Acceptance Criteria)

- **AC-301:** Khách chưa đăng nhập mở trang chủ xem được trọn vẹn **Bài C01**, Topbar trên iPhone 16 (`393x852`) và Mobile nhỏ (`360x800`) hiển thị thêm nút `Đăng nhập` mà vẫn không đè chữ hay tràn ngang (`0px` overflow), giữ chuẩn `0%` emoji.
- **AC-302:** Khách bấm vào `C02` hoặc tab `Luyện Phản Xạ` sẽ thấy màn hình khóa yêu cầu Đăng nhập Google; vẫn có thể bấm quay lại `C01` đọc bình thường.
- **AC-303:** Học viên đăng nhập Gmail mới → gửi lời nhắn xin quyền → trạng thái chuyển sang `pending` (chống gửi trùng) → Admin mở link `/admin/approve?email=...&token=...` bấm Phê duyệt (`POST`) → Học viên mở khóa toàn bộ 42 bài & công cụ luyện tập.
- **AC-304:** Học viên bấm **Đánh dấu hoàn thành bài C02** → Tiến độ cập nhật lên `2/21` Junior (hoặc theo danh sách bài hoàn thành của user), tải lại trang (`reload`) vẫn giữ nguyên dữ liệu từ Server Cloud Store.
