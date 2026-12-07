# Từ Điển 42 Định Nghĩa Cốt Lõi & Kịch Bản Thực Hành (Concept Catalog — SSOT v2)

Đồng bộ 1:1 với [STUDY_PROGRESS.md](../../../../STUDY_PROGRESS.md) và `study-hub/data/` theo quy chuẩn **Spec-Driven Development** (`21 Junior · 14 Middle · 7 Senior`).

---

## CHẶNG 1: TƯ DUY & KIẾN TRÚC CỐT LÕI (`practice/01-fundamentals/`)

### C01 — Manual vs Automation & Cấu trúc 3 phần của Test
- **Cấp độ:** `Junior`
- **Bản chất:** Manual QA giữ phần tư duy kịch bản & Exploratory Testing; Automation giữ các luồng Smoke/Regression ổn định theo cấu trúc **Arrange → Act → Assert** và nguyên tắc **`One test = One behavior`**.
- **Câu hỏi xoáy:** *"Nếu PM yêu cầu tự động hóa 100% test cases kể cả UI đang sửa mỗi ngày, bạn phản biện thế nào? Vì sao không gộp nhiều hành vi vào chung 1 hàm `test()`?"*
- **Micro-Lab (`c01-exercise.spec.ts`):** Tách bài Mega-test trên `sandbox-app` thành 2 bài `test()` độc lập và vượt qua Strict Mode bằng nối chuỗi `filter()`.

### C02 — Kiến trúc Browser · BrowserContext · Page & Test Isolation
- **Cấp độ:** `Junior`
- **Bản chất:** `Browser` (tiến trình nặng) → `BrowserContext` (phiên ẩn danh cô lập `cookies`/`localStorage`, tạo trong vài ms) → `Page` (tab trình duyệt). Giao tiếp hai chiều qua WebSocket/CDP.
- **Câu hỏi xoáy:** *"Hai `Page` cùng `BrowserContext` khác gì hai `Page` ở 2 `BrowserContext`? Tại sao không gọi `chromium.launch()` mới cho từng test?"*
- **Micro-Lab (`c02-exercise.spec.ts`):** Dùng fixture `{ browser }` tạo 2 `BrowserContext` kiểm chứng phiên `member` và `guest` tách biệt hoàn toàn, nhớ `.close()`.

### C03 — TypeScript thiết yếu, async/await & JS Event Loop cho QA
- **Cấp độ:** `Junior`
- **Bản chất:** Nắm vững `const/let`, `type/interface` cho test data, `Promise` & `async/await`, thứ tự `Call Stack → Microtask (Promise) → Macrotask (setTimeout)`, và dùng `for...of` thay vì `forEach(async...)`.
- **Câu hỏi xoáy:** *"Tại sao quên `await` trước `expect(...).toBeVisible()` có thể làm bài test báo PASS giả? Và tại sao không dùng `array.forEach(async ...)` để click tuần tự?"*
- **Micro-Lab (`c03-exercise.spec.ts`):** Định nghĩa `interface TaskInput`, sửa lỗi thiếu `await` và chuyển `forEach` sang `for...of` thêm 3 tasks tuần tự.

### C04 — Cơ chế Auto-waiting & 6 bước Actionability Checks
- **Cấp độ:** `Junior`
- **Bản chất:** Trước mỗi action, Playwright tự chờ: `Attached` → `Visible` → `Stable` → `Receives Events` (không bị che, không dính `inert` 1.65) → `Enabled` (+ `Editable`).
- **Câu hỏi xoáy:** *"Khi `locator.click()` bị Timeout 30s, có chắc là không tìm thấy phần tử không? Tại sao không nên lạm dụng `click({ force: true })`?"*
- **Micro-Lab (`c04-exercise.spec.ts`):** Bấm nút mở khóa sau 600ms trên `sandbox-app` mà không dùng `waitForTimeout`.

### C05 — Tổ chức Test & Các Modifiers dễ nhầm (step, only, skip, fixme, slow)
- **Cấp độ:** `Junior`
- **Bản chất:** `test.describe`, `test.step`, `test.only` (chặn trên CI bằng `forbidOnly`), `test.skip` (không áp dụng cho môi trường) vs `test.fixme` (đang có bug thật kèm mã ticket), `test.slow()` (3x timeout).
- **Câu hỏi xoáy:** *"Phân biệt khi nào dùng `test.skip()` và khi nào dùng `test.fixme()`? Làm sao chặn 100% lỗi đẩy nhầm `test.only` lên CI?"*
- **Micro-Lab (`c05-exercise.spec.ts`):** Tổ chức bài test với `test.step`, gắn tag `@smoke` và kiểm chứng `forbidOnly`.

### C06 — Timeouts & Quy trình Debug chuẩn với Trace Viewer
- **Cấp độ:** `Junior`
- **Bản chất:** Tách biệt Test timeout (30s) và Expect timeout (5s). Quy trình debug: HTML Report → `Trace Viewer` (`trace: 'on-first-retry'`, DOM Snapshot Before/After, Network, Console) → `--ui` / `--debug`.
- **Câu hỏi xoáy:** *"Tại sao trên CI cấu hình `trace: 'on-first-retry'` là tối ưu nhất thay vì `'on'` hoặc `'off'`?"*
- **Micro-Lab (`c06-exercise.spec.ts`):** Thực hành ghi đè expect timeout cục bộ và đọc file `trace.zip`.

---

## CHẶNG 2: LOCATOR, ASSERTIONS & TƯƠNG TÁC UI (`practice/02-ui-mastery/`)

### C07 — Thang ưu tiên Locator ("Locator Ladder") & Quy tắc Strict Mode
- **Cấp độ:** `Junior`
- **Bản chất:** Ưu tiên `getByRole` > `getByLabel`/`getByPlaceholder` > `getByText` > `getByTestId` > CSS/XPath. Strict Mode bắt buộc 1 locator khi thao tác chỉ được khớp duy nhất 1 phần tử.
- **Câu hỏi xoáy:** *"Tại sao `getByRole('button', { name: 'Sign in' })` được ưu tiên hơn cả `getByTestId`? Khi nào thì nên dùng `getByTestId`?"*
- **Micro-Lab (`c07-exercise.spec.ts`):** Refactor toàn bộ CSS selector giòn trên `sandbox-app` sang semantic locators.

### C08 — Web-First Assertions vs Non-Retrying Checks
- **Cấp độ:** `Junior`
- **Bản chất:** `await expect(loc).toBeVisible()` / `toHaveText()` tự động retry đến 5s; còn `await loc.isVisible()` trả boolean ngay lập tức tại 0ms không chờ đợi.
- **Câu hỏi xoáy:** *"Giải thích vì sao `expect(await btn.isEnabled()).toBe(true)` gây flaky test còn `await expect(btn).toBeEnabled()` thì luôn ổn định?"*
- **Micro-Lab (`c08-exercise.spec.ts`):** Thay toàn bộ các câu kiểm tra boolean tức thì bị lỗi sang Web-first assertions.

### C09 — Filtering, Chaining & Scoping nâng cao
- **Cấp độ:** `Junior`
- **Bản chất:** Thu hẹp vùng tìm kiếm bằng `filter({ hasText, has })`, `.and()`, `.or()`, `locator.visible()` (1.63), `locator.within()` (1.64) thay vì đếm `.nth()` dễ vỡ.
- **Câu hỏi xoáy:** *"Bảng có 20 dòng đơn hàng cùng có nút 'Hủy', làm sao bấm đúng nút 'Hủy' của đơn `#ORD-99` mà không dùng XPath hay `.nth()`?"*
- **Micro-Lab (`c09-exercise.spec.ts`):** Lọc bảng gói cước và kiểm tra nút ẩn `#delete-all-hidden` bằng `.visible()`.

### C10 — Các thao tác Input & Bẫy Hydration / networkidle
- **Cấp độ:** `Junior`
- **Bản chất:** `fill()` gán nhanh toàn chuỗi vs `pressSequentially()` gõ từng phím bắn `keydown`. Hiểu lỗi SSR Hydration nuốt cú click sớm và lý do tránh `waitForLoadState('networkidle')`.
- **Câu hỏi xoáy:** *"Khi nào bắt buộc dùng `pressSequentially()` thay cho `fill()`? Tại sao Playwright khuyên tránh `networkidle`?"*
- **Micro-Lab (`c10-exercise.spec.ts`):** Đối chiếu bộ đếm phím `keydown-count` giữa `fill('1234')` và `pressSequentially('1234')`.

### C11 — Multi-Tab / Popup, Dialogs & Upload / Download File
- **Cấp độ:** `Junior`
- **Bản chất:** Quy tắc sống còn: khởi tạo Promise lắng nghe (`waitForEvent('popup' | 'download')`, `page.once('dialog')`) **trước** hoặc song song (`Promise.all`) với cú click kích hoạt.
- **Câu hỏi xoáy:** *"Mặc định Playwright xử lý `window.confirm()` như thế nào nếu bạn không viết code bắt sự kiện? Tại sao đặt `waitForEvent('download')` sau `click()` lại gây treo?"*
- **Micro-Lab (`c11-exercise.spec.ts`):** Bấm OK hộp thoại xóa tài khoản, upload file, tải `sample-report.txt` và bắt tab mới trên `sandbox-app`.

### C12 — Xử lý iframe (frameLocator) & Open Shadow DOM
- **Cấp độ:** `Junior`
- **Bản chất:** Dùng `page.frameLocator('#payment-frame')` cho `<iframe>`; trong khi CSS và `getByRole`/`getByText` tự động xuyên qua Open Shadow DOM (chỉ XPath không xuyên được).
- **Câu hỏi xoáy:** *"Cách Playwright tương tác với phần tử trong `<iframe>` khác với `Open Shadow DOM` như thế nào?"*
- **Micro-Lab (`c12-exercise.spec.ts`):** Thanh toán thẻ `'4242'` trong `#payment-frame` và đọc token trong Shadow DOM.

### C13 — Bản chất Locator (Lazy) vs ElementHandle (page.$)
- **Cấp độ:** `Middle`
- **Bản chất:** `Locator` lưu công thức truy vấn lại DOM mới nhất mỗi lần hành động; `ElementHandle` (`page.$`) giữ con trỏ DOM tĩnh nên bị lỗi Stale Element khi UI re-render.
- **Câu hỏi xoáy:** *"Vì sao kiến trúc `Locator` của Playwright giải quyết triệt để lỗi `StaleElementReferenceException` kinh niên của Selenium?"*
- **Micro-Lab (`c13-exercise.spec.ts`):** Chứng minh `Locator` sống sót qua nhiều lần danh sách task render lại DOM.

---

## CHẶNG 3: FRAMEWORK, POM, FIXTURES & AUTH (`practice/03-engineering/`)

### C14 — Page Object Model (POM) chuẩn & Những cái bẫy cần tránh
- **Cấp độ:** `Junior`
- **Bản chất:** Đóng gói Locators & Actions của từng trang/component vào class; giữ các câu lệnh `expect` kiểm chứng nghiệp vụ ở ngoài file `.spec.ts`.
- **Câu hỏi xoáy:** *"Tại sao không nên giấu toàn bộ câu lệnh `expect` nghiệp vụ vào sâu bên trong hàm của Page Object?"*
- **Micro-Lab (`c14-exercise.spec.ts`):** Xây dựng `LoginPage` POM và viết 2 test cases đăng nhập thành công / thất bại.

### C15 — Custom Fixtures (test.extend) vs beforeEach / beforeAll
- **Cấp độ:** `Junior`
- **Bản chất:** `test.extend` dùng `await use(val)` đóng gói cả Setup (trước `use`) và Teardown tự động (sau `use`), chỉ khởi chạy theo nhu cầu từng bài test, an toàn hơn `beforeAll`.
- **Câu hỏi xoáy:** *"Custom Fixtures trong Playwright có ưu điểm gì vượt trội hơn cặp `beforeEach` / `afterEach` truyền thống?"*
- **Micro-Lab (`c15-exercise.spec.ts`):** Viết fixture `tempTask` tự tạo task qua API trước test và tự xóa sạch sau khi test xong.

### C16 — Quản lý Xác thực với storageState & Đa phân quyền (RBAC)
- **Cấp độ:** `Junior`
- **Bản chất:** Đăng nhập 1 lần ở `setup` project (hoặc qua API), lưu `playwright/.auth/admin.json` (đưa vào `.gitignore`), nạp vào các test sau để bỏ qua màn hình Login lặp lại.
- **Câu hỏi xoáy:** *"Làm sao tối ưu thời gian đăng nhập cho 300 bài test có 2 quyền Admin & Member, đồng thời vẫn test được riêng chính trang Login?"*
- **Micro-Lab (`c16-exercise.spec.ts`):** Đăng nhập qua API `/api/login`, trích xuất `storageState` nạp vào context mới gọi `/api/admin/users`.

### C17 — 4 Chiến lược Seed Data & LIFO Teardown
- **Cấp độ:** `Middle`
- **Bản chất:** 4 cách tạo dữ liệu: UI, `addInitScript` (`localStorage`), API, Setup Project. Khi dọn dữ liệu luôn xóa theo thứ tự ngược **LIFO (Last-In, First-Out)**.
- **Câu hỏi xoáy:** *"Bài test chức năng 'Hủy đơn hàng' nên tạo đơn hàng bằng UI hay API? Tại sao teardown dữ liệu phải theo thứ tự LIFO?"*
- **Micro-Lab (`c17-exercise.spec.ts`):** Dùng `addInitScript` và API để seed dữ liệu tức thì không qua form UI.

### C18 — Kiến trúc 3 tầng Fixture (testData -> api -> authedPage)
- **Cấp độ:** `Middle`
- **Bản chất:** Phân lớp fixture độc lập: `testData` (sinh dữ liệu duy nhất mỗi worker) → `api` (`request.newContext` + `await ctx.dispose()`) → `authedPage`.
- **Câu hỏi xoáy:** *"Điều gì xảy ra khi chạy song song 4 workers nếu test data dùng chung một email hoặc tên sản phẩm cố định?"*
- **Micro-Lab (`c18-exercise.spec.ts`):** Ghép nối 3 tầng fixture chạy song song an toàn trên `sandbox-app`.

### C19 — Cấu trúc Enterprise Framework, Tagging & ESLint Rule Guard
- **Cấp độ:** `Senior`
- **Bản chất:** Quản trị repo đông người bằng cấu trúc phân tầng chuẩn, hệ thống tag (`@smoke`, `@p0`), và Custom ESLint rules tự chặn `waitForTimeout` / inline locators ngay từ lúc commit.
- **Câu hỏi xoáy:** *"Khi quản lý repo có 10 QA cùng code, làm sao chặn tự động code ẩu (`waitForTimeout`, quên tag, import sai fixture) mà không tốn sức soi thủ công từng PR?"*
- **Micro-Lab (`c19-exercise.spec.ts`):** Thiết lập quy tắc kiểm tra tĩnh chống anti-pattern trên thư mục `practice/`.

---

## CHẶNG 4: API TESTING, NETWORK & MOCKING (`practice/04-api-network/`)

### C20 — Bản chất HTTP Status Codes trong API Testing
- **Cấp độ:** `Junior`
- **Bản chất:** Phân biệt rõ `200/201`, `400` (sai body), `401` (chưa xác thực / sai token), `403` (đã đăng nhập nhưng thiếu quyền), `404` (không tồn tại), `500` (lỗi server). Assert chính xác 1 mã + field trong body.
- **Câu hỏi xoáy:** *"Phân biệt `401` và `403` bằng ví dụ thực tế. Tại sao cấm viết `expect([401, 403]).toContain(res.status())`?"*
- **Micro-Lab (`c20-exercise.spec.ts`):** Gọi đủ các endpoint trả `400`, `401`, `403`, `404` trên `sandbox-app` và assert chặt cả status lẫn error code.

### C21 — Thiết kế API Test chuyên sâu với APIRequestContext
- **Cấp độ:** `Junior`
- **Bản chất:** Kiểm thử đủ 3 lớp (Status + Business Data + JSON Schema), phân biệt `PUT` (thay thế, idempotent) vs `PATCH` (sửa một phần) vs `POST`, cảnh giác bẫy HTTP `200 OK` nhưng body chứa mã lỗi.
- **Câu hỏi xoáy:** *"Tính chất Idempotency trong REST API là gì? Ngoài mã 200 OK bạn cần kiểm tra những gì để không lọt bug API?"*
- **Micro-Lab (`c21-exercise.spec.ts`):** Viết trọn bộ kiểm thử CRUD `/api/tasks` kèm kiểm tra cấu trúc schema trả về.

### C22 — Chờ & Bắt gói tin mạng (waitForRequest / waitForResponse)
- **Cấp độ:** `Middle`
- **Bản chất:** Đồng bộ hành động UI với gói tin API thực tế và kiểm tra payload gửi đi hoặc phát hiện lỗi Frontend gọi trùng 2 request thanh toán.
- **Câu hỏi xoáy:** *"Làm thế nào kiểm tra chính xác payload JSON mà Frontend gửi ngầm lên server khi bấm nút Submit, đồng thời phát hiện nếu nút đó bắn trùng 2 request?"*
- **Micro-Lab (`c22-exercise.spec.ts`):** Bắt và kiểm tra gói tin `POST /api/login` khi bấm nút `Sign in` trên UI.

### C23 — Network Mocking & Stubbing với page.route() & HAR
- **Cấp độ:** `Middle`
- **Bản chất:** Chặn request bằng `page.route()` (`fulfill`, `abort`, `continue`) để test giao diện xử lý lỗi 500/timeout/empty state; **tuyệt đối không mock chính API nghiệp vụ mà bài E2E cần chứng minh**.
- **Câu hỏi xoáy:** *"Khi nào NÊN mock API bằng `page.route()`, và khi nào việc mock API sẽ làm bài E2E mất hết giá trị bắt lỗi?"*
- **Micro-Lab (`c23-exercise.spec.ts`):** Giả lập `/api/login` trả về `500` để kiểm chứng thông báo lỗi trên giao diện `sandbox-app`.

### C24 — Browser API Mocking, page.clock, Service Workers & CDP
- **Cấp độ:** `Senior`
- **Bản chất:** Tiêm script sớm bằng `addInitScript`, đóng băng/tua thời gian bằng `page.clock`, chặn Service Worker (`serviceWorkers: 'block'`) và kết nối WebView2 qua `connectOverCDP`.
- **Câu hỏi xoáy:** *"Làm thế nào kiểm thử tính năng 'Tự động đăng xuất sau 30 phút không thao tác' mà bài test chỉ tốn 2 giây chạy?"*
- **Micro-Lab (`c24-exercise.spec.ts`):** Thực hành `page.clock` tua nhanh bộ đếm thời gian và `addInitScript`.

---

## CHẶNG 5: FLAKY, PARALLELISM, VISUAL & A11Y (`practice/05-quality-scale/`)

### C25 — Chẩn đoán & Triệt tiêu Flaky Tests (Retries & 5 Root Causes)
- **Cấp độ:** `Junior`
- **Bản chất:** `retries` trên CI giúp gắn nhãn bài `Flaky` (đỏ lần 1, xanh lần 2) và thu `trace.zip`. 5 nguyên nhân gốc: non-retrying checks, thiếu `await`, đụng độ dữ liệu song song, animation/hydration, phụ thuộc thời gian thực.
- **Câu hỏi xoáy:** *"Nếu đồng nghiệp đề xuất nâng `retries: 5` để pipeline hết đỏ, bạn góp ý thế nào? Quy trình bạn mổ xẻ một bài Flaky Test ra sao?"*
- **Micro-Lab (`c25-exercise.spec.ts`):** Chữa dứt điểm 3 lỗi gây chập chờn trong một file test mẫu.

### C26 — Parallel Execution, Workers, Sharding & Locks
- **Cấp độ:** `Middle`
- **Bản chất:** `workers` chạy đa nhân trên 1 máy; `--shard=1/4` chia file test ra 4 máy CI rồi gộp bằng `blob` reporter + `merge-reports`; `lock` bảo vệ tài nguyên không thể chạy chung.
- **Câu hỏi xoáy:** *"Phân biệt `workers` và `--shard`. Làm sao rút ngắn bộ 400 bài test đang chạy 40 phút xuống dưới 8 phút trên CI?"*
- **Micro-Lab (`c26-exercise.spec.ts`):** Chạy thử nghiệm sharding và gộp báo cáo trên local.

### C27 — Kiểm tra tính độc lập thứ tự chạy với --shuffle & seed
- **Cấp độ:** `Middle`
- **Bản chất:** Cờ `--shuffle` (1.64+) đảo ngẫu nhiên thứ tự chạy để phát hiện bài B sống nhờ dữ liệu bài A để lại; dùng `--shuffle <seed>` tái hiện chính xác thứ tự gây lỗi.
- **Câu hỏi xoáy:** *"Bài test chạy một mình thì fail nhưng chạy cả bộ test từ đầu thì pass — nguyên nhân là gì và dùng tính năng nào để lật tẩy tự động?"*
- **Micro-Lab (`c27-exercise.spec.ts`):** Tách bỏ sự phụ thuộc thứ tự ngầm giữa 2 bài test để vượt qua `--shuffle`.

### C28 — Visual Regression vs Aria Snapshot Testing
- **Cấp độ:** `Middle`
- **Bản chất:** `toHaveScreenshot()` so từng pixel (cần `mask`, tắt animation, chạy chung OS Docker); `toMatchAriaSnapshot()` chụp cây cấu trúc ngữ nghĩa YAML cực nhẹ và không vỡ do lệch font Mac/Linux.
- **Câu hỏi xoáy:** *"Vì sao chụp ảnh baseline trên Windows/Mac đem lên Linux CI rất hay fail? Khi nào nên dùng `toMatchAriaSnapshot()` thay cho `toHaveScreenshot()`?"*
- **Micro-Lab (`c28-exercise.spec.ts`):** Viết Aria Snapshot bảo vệ cấu trúc bảng gói cước trên `sandbox-app`.

### C29 — Device Emulation & Accessibility Testing (a11y)
- **Cấp độ:** `Middle`
- **Bản chất:** Giả lập viewport mobile (`devices['iPhone 15']`), `locale`, `timezoneId`, `colorScheme` trên context và quét lỗi trợ năng WCAG tự động bằng `@axe-core/playwright`.
- **Câu hỏi xoáy:** *"Emulation thiết bị di động trên Playwright kiểm tra tốt những gì và có giới hạn gì so với thiết bị vật lý thật?"*
- **Micro-Lab (`c29-exercise.spec.ts`):** Kiểm thử giao diện Responsive Mobile & Dark Mode tự động bằng Playwright.

---

## CHẶNG 6: GIT WORKFLOW & CI/CD THỰC CHIẾN (`practice/06-cicd/`)

### C30 — Git Workflow cho QA & Chiến lược tách PR Smoke vs Nightly Regression
- **Cấp độ:** `Junior`
- **Bản chất:** Làm việc trên nhánh feature, mở PR, giải quyết merge conflict sạch sẽ; tách pipeline thành **PR Smoke Gate** (`--grep @smoke`, <5 phút) và **Nightly Full Regression** (đa trình duyệt + `--shuffle`).
- **Câu hỏi xoáy:** *"Bạn tổ chức nhánh Git khi viết test cùng team như thế nào? Tại sao không chạy toàn bộ 1.000 bài E2E ở mỗi Pull Request của Developer?"*
- **Micro-Lab (`c30-exercise.yml`):** Thiết kế cấu hình GitHub Actions 2 tầng Smoke PR & Nightly Regression.

### C31 — Bảo toàn Artifacts (if: always) & Quy trình 5 bước cứu CI đỏ
- **Cấp độ:** `Junior`
- **Bản chất:** Bắt buộc đặt `if: always()` (GitHub) / `when: always` (GitLab) ở bước upload report & `trace.zip`, nếu không khi test fail pipeline dừng sớm sẽ mất toàn bộ bằng chứng debug.
- **Câu hỏi xoáy:** *"Job E2E trên CI bị đỏ nhưng mục Artifacts trống trơn không có report hay trace — lỗi cấu hình nằm ở đâu và 5 bước bạn xử lý khi CI đỏ là gì?"*
- **Micro-Lab (`c31-exercise.md`):** Tìm và sửa 4 lỗi cấu hình trong một file workflow CI mẫu.

### C32 — Đa môi trường (BASE_URL), Docker Pinning & Quản lý CI Secrets
- **Cấp độ:** `Middle`
- **Bản chất:** Quản lý `BASE_URL` qua biến môi trường, pin cứng tag Docker `mcr.microsoft.com/playwright:vX.Y.Z` khớp với `package-lock.json` (`npm ci`), bảo vệ Secrets không lộ ra log/trace, chỉ chạy bài read-only trên Production.
- **Câu hỏi xoáy:** *"Chuyện gì xảy ra nếu nâng `@playwright/test` trong `package.json` mà quên đổi phiên bản Docker image trên CI?"*
- **Micro-Lab (`c32-exercise.spec.ts`):** Cấu hình đọc môi trường linh hoạt và tự skip test ghi dữ liệu khi `ENV=prod`.

### C33 — GitLab CI nâng cao trong Enterprise (rules, needs, resource_group)
- **Cấp độ:** `Senior`
- **Bản chất:** Điều phối pipeline phức tạp với `workflow:rules`, `needs`, và dùng `resource_group` cấp phát tài khoản UAT theo slot chống việc 2 pipeline chạy song song đá văng phiên hoặc sửa đè giỏ hàng của nhau.
- **Câu hỏi xoáy:** *"Khi 5 Merge Requests cùng chạy test trên chung 1 môi trường Staging và làm hỏng dữ liệu tài khoản dùng chung của nhau, bạn thiết kế cơ chế chống đụng độ như thế nào?"*
- **Micro-Lab:** Giải quyết 4 kịch bản sự cố GitLab CI thực tế.

---

## CHẶNG 7: AI, CẬP NHẬT MỚI & THỰC CHIẾN PHỎNG VẤN (`practice/07-senior-ai/`)

### C34 — Bộ ba AI: Playwright MCP vs Playwright CLI vs WebMCP
- **Cấp độ:** `Middle`
- **Bản chất:** `Playwright MCP` & `Playwright CLI` giúp AI khám phá trang và sinh code test; còn chạy cổng chất lượng trên CI vẫn phải là code `Playwright Test` tất định (nhanh, ổn định, 0 chi phí token).
- **Câu hỏi xoáy:** *"Tại sao chúng ta dùng Playwright MCP để hỗ trợ viết test chứ không thay thế luôn bộ chạy Playwright Test trên CI bằng AI tự bấm?"*
- **Micro-Lab:** Thực hành chu trình Explore → Generate chuẩn POM → Deterministic CI Run.

### C35 — Accessibility Snapshot (ref) vs Vision Mode & Guardrails
- **Cấp độ:** `Middle`
- **Bản chất:** Mã `ref=e12` trong MCP snapshot chỉ có hiệu lực tạm thời, cấm lưu vào spec; dùng `SKILL.md` + `AGENTS.md` + ESLint làm hàng rào ngăn AI sinh code chứa `waitForTimeout` hoặc XPath xấu.
- **Câu hỏi xoáy:** *"Khi ứng dụng AI để tăng tốc viết Automation Test, rủi ro lớn nhất với codebase là gì và bạn dựng hàng rào kiểm soát ra sao?"*
- **Micro-Lab:** Review và làm sạch một bài test do AI viết sai chuẩn.

### C36 — Điểm nhấn phiên bản mới (Playwright 1.63 -> 1.65)
- **Cấp độ:** `Middle`
- **Bản chất:** Nắm các cải tiến nổi bật: kiểm tra `inert` trong Auto-wait (1.65), Node 22+, `--pass-with-no-tests` cho shard rỗng (1.65), `--shuffle` (1.64), `locator.within()` (1.64), `locator.visible()` (1.63).
- **Câu hỏi xoáy:** *"Kể tên 2–3 tính năng mới gần đây của Playwright mà bạn đánh giá giúp giảm flaky hoặc vận hành CI tốt hơn."*
- **Micro-Lab:** Áp dụng các API lọc mới nhất trên `sandbox-app`.

### C37 — So sánh Kiến trúc Playwright vs Selenium vs Cypress
- **Cấp độ:** `Junior`
- **Bản chất:** So sánh khách quan: Selenium (HTTP WebDriver truyền thống, hệ sinh thái đa ngôn ngữ lâu đời); Cypress (chạy trong vòng lặp browser trực quan nhưng hạn chế multi-tab/multi-user); Playwright (Out-of-process WebSocket/CDP, `BrowserContext` siêu nhanh, native auto-wait, đa tab/đa engine).
- **Câu hỏi xoáy:** *"So sánh kiến trúc và ưu/nhược điểm giữa Playwright, Selenium và Cypress. Trong trường hợp nào bạn vẫn có thể khuyên khách hàng giữ lại Selenium?"*
- **Micro-Lab:** Chuyển đổi tư duy từ đoạn mã kiểu Selenium cũ sang Playwright chuẩn.

### C38 — Tình huống Senior #1: Test Suite chậm & Hiệu quả bắt bug thấp
- **Cấp độ:** `Senior`
- **Bản chất:** Giải quyết bài toán 700 test chạy 60 phút vẫn lọt bug theo khung 5 bước **Context → Problem → Investigation → Action → Result** (API seed, sharding, thanh lọc test trùng lặp, siết chặt assertions).
- **Câu hỏi xoáy:** *"Dự án có 700 bài E2E chạy mất 1 tiếng nhưng mỗi đợt release vẫn lọt bug lớn. Bạn chẩn đoán và cải tổ như thế nào?"*

### C39 — Tình huống Senior #2: Flaky trên CI & Lỗi môi trường 503
- **Cấp độ:** `Senior`
- **Bản chất:** Xử lý hiện tượng "máy local luôn xanh, lên Docker CI thi thoảng đỏ" bằng Trace Viewer, tái hiện giới hạn CPU/RAM, đồng bộ hydration và gắn `__trace_id` truy vết log cùng Backend.
- **Câu hỏi xoáy:** *"Hãy kể quy trình bạn điều tra một lỗi chỉ xảy ra ngẫu nhiên trên môi trường CI mà chạy trên laptop cá nhân 20 lần đều pass."*

### C40 — Tình huống Senior #3: Quản trị AI Tests & Release Sign-off
- **Cấp độ:** `Senior`
- **Bản chất:** Xây dựng quy trình Quarantine cách ly test flaky, đo lường sức khỏe bộ test (Pass rate, Flake rate, Defect detection) và lập tiêu chí **Go/No-Go Release Sign-off**.
- **Câu hỏi xoáy:** *"Dựa vào những chỉ số và bằng chứng cụ thể nào để bạn tự tin ký xác nhận Go/No-Go cho một bản Release lớn?"*

### C41 — Thi thử Tổng hợp Vòng Kỹ Thuật (Live Coding 20 phút)
- **Cấp độ:** `Middle`
- **Bản chất:** Đề thi thực hành tổng hợp kết nối API Seed + `storageState` + POM + Custom Fixture + Table/Iframe/Network trên `sandbox-app`.

### C42 — Thi thử Phỏng vấn Tổng duyệt (Mock Interview Full Loop)
- **Cấp độ:** `Senior`
- **Bản chất:** Phỏng vấn mô phỏng 10 câu liên hoàn từ nền tảng Junior lên xử lý tình huống Senior kèm phiếu đánh giá năng lực toàn diện.
