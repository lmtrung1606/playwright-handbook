/**
 * AUTOBASE STUDY HUB v2 — CURRICULUM PART 2 (C22 -> C42)
 * Governed by SDD Single Source of Truth (specs/001-study-hub-v2-responsive/data-model.md)
 */
window.STUDY_HUB_PART2 = {
  lessons: [
    // ===================== CHẶNG 4 (C22 - C24) =====================
    {
      id: 'C22',
      stageId: 'stage-4',
      level: 'middle',
      title: 'Chờ & Bắt gói tin mạng (waitForRequest / waitForResponse)',
      status: 'not_started',
      keywords: ['page.waitForResponse', 'page.waitForRequest', 'Payload Verification', 'Duplicate API Detection'],
      oneLiner: 'Nghe lén chính xác gói tin JSON mà giao diện gửi ngầm lên Backend và bắt tận tay lỗi bấm nút 1 lần bắn trùng 2 request.',
      deepTheory: {
        analogy:
          '`waitForRequest` và `waitForResponse` giống như gắn "máy soi hành lý ở trạm thu phí giữa Frontend và Backend": người dùng vừa bấm nút Lưu trên UI, bạn kiểm tra được luôn chiếc xe tải ngầm chở đúng món hàng JSON nào đi lên server và nhận biên lai mã bao nhiêu quay về!',
        whyItMatters: [
          'Loại bỏ hoàn toàn trò đoán mò `waitForTimeout(2000)` để chờ API lưu xong.',
          'Phát hiện những lỗi ngầm mà mắt nhìn UI không thấy được (ví dụ: bấm nút Thanh toán 1 lần nhưng code React lỗi gọi trùng 2 lệnh `POST /api/pay`).',
        ],
        coreMechanics: [
          { term: 'Đăng ký Promise chờ TRƯỚC khi Click', detail: 'Viết `const resPromise = page.waitForResponse("**/api/login")` (không `await` ở dòng này!), tiếp theo gọi `await btn.click()`, rồi mới `const res = await resPromise`.' },
          { term: 'Soi Request Payload gửi đi', detail: 'Từ `res.request().postDataJSON()`, bạn kiểm tra chính xác Frontend có gửi đúng tham số lọc/sắp xếp/mã giảm giá lên server không.' },
          { term: 'Bắt lỗi gọi trùng API (page.on("request"))', detail: 'Đếm số lượng request khớp URL phát sinh sau 1 cú click để đảm bảo `count === 1`.' },
        ],
        codeWalkthrough: {
          caption: 'Vừa bấm Sign in trên giao diện vừa kiểm chứng gói tin POST /api/login gửi đi và nhận về:',
          code: `test('Đồng bộ UI và kiểm tra gói tin mạng ngầm của nút Sign in', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Email').fill('member@autobase.local');
  await page.getByLabel('Password').fill('Member@123');

  // 1. Đặt lưới chờ gói tin TRƯỚC cú click
  const loginResPromise = page.waitForResponse(
    (res) => res.url().includes('/api/login') && res.request().method() === 'POST',
  );

  // 2. Kích hoạt hành động trên UI
  await page.getByRole('button', { name: 'Sign in' }).click();

  // 3. Thu lưới kiểm tra cả dữ liệu gửi đi lẫn phản hồi trả về
  const loginRes = await loginResPromise;
  expect(loginRes.request().postDataJSON()).toEqual({
    email: 'member@autobase.local',
    password: 'Member@123',
  });
  expect(loginRes.status()).toBe(200);
});`,
        },
        antiPatterns: [
          {
            bad: 'Gọi `await signInBtn.click()` xong rồi dòng dưới mới viết `await page.waitForResponse("**/api/login")`.',
            good: 'Khởi tạo `waitForResponse` trước khi `click()` hoặc bọc cả hai trong `Promise.all([...])`.',
            reason: 'Với API phản hồi nhanh trong vài ms, gói tin đã đi qua xong trước khi dòng `waitForResponse` phía dưới kịp chạy -> treo cứng 30s!',
          },
          {
            bad: 'Lọc URL quá chung chung như `page.waitForResponse((res) => res.status() === 200)`.',
            good: 'Chỉ rõ cả đường dẫn URL lẫn HTTP method (`res.url().includes("/api/login") && res.request().method() === "POST"`).',
            reason: 'Lọc chung chung sẽ bắt nhầm request tải file ảnh hoặc request `OPTIONS` (CORS preflight) chạy trước!',
          },
        ],
        interviewQA: [
          {
            q: 'Làm thế nào dùng Playwright để chứng minh lỗi Frontend bắn trùng 2 request thanh toán giống hệt nhau khi người dùng bấm nút Pay 1 lần?',
            a: 'Em gắn bộ đếm sự kiện `let payCalls = 0; page.on("request", req => { if (req.url().includes("/api/pay") && req.method() === "POST") payCalls++; });` trước khi bấm nút Pay, chờ giao diện hoàn tất phản hồi rồi assert `expect(payCalls).toBe(1)`. Nếu Frontend thiếu debounce hoặc gọi lặp trong `useEffect`, bài test sẽ bắt quả tang ngay.',
          },
        ],
      },
      myReport: null,
    },

    {
      id: 'C23',
      stageId: 'stage-4',
      level: 'middle',
      title: 'Network Mocking & Stubbing với page.route() & HAR',
      status: 'not_started',
      keywords: ['page.route()', 'route.fulfill()', 'route.abort()', 'route.continue()', 'routeFromHAR()'],
      oneLiner: 'Chủ động dựng giả kịch bản server sập 500 hoặc mạng rớt ngay trong tích tắc — nhưng phải nhớ ranh giới vàng khi nào CẤM được mock.',
      deepTheory: {
        analogy:
          'Làm sao kiểm tra xem giao diện web có hiện thông báo lịch sự "Hệ thống đang bảo trì" khi máy chủ ngân hàng bị sập `500`, chẳng lẽ bạn phải rút dây điện sập server thật?! `page.route()` giống như "diễn tập phòng cháy": chặn ngay trước cửa trình duyệt và trả giả tờ giấy báo lỗi `500` để xem giao diện ứng xử có mượt hay bị trắng trang!',
        whyItMatters: [
          'Giúp kiểm thử dễ dàng các edge-cases cực khó tạo bằng dữ liệu thật (server lỗi 500, timeout, danh sách trống, bên thứ 3 thu phí).',
          'Hiểu rõ **khi nào CẤM mock** là thước đo phân biệt kỹ sư hiểu bản chất E2E với người lạm dụng mock làm mù bộ test.',
        ],
        coreMechanics: [
          { term: 'route.fulfill({ status, json })', detail: 'Trả thẳng dữ liệu giả lập do bạn chỉ định mà không hề gửi request tới Backend thật.' },
          { term: 'route.abort() & route.continue()', detail: '`abort()` giả lập mất mạng/chặn tải ảnh quảng cáo nặng; `continue()` sửa thêm header rồi vẫn cho đi tiếp tới server thật.' },
          { term: 'page.routeFromHAR()', detail: 'Thu âm toàn bộ lưu lượng API ra file `.har` một lần rồi phát lại offline siêu nhanh cho các bài test thuần giao diện phức tạp.' },
          { term: 'Ranh giới vàng của Mocking', detail: 'CHỈ mock lỗi server (500/503), dịch vụ bên thứ 3 ngoài tầm kiểm soát; TUYỆT ĐỐI KHÔNG mock chính API nghiệp vụ cốt lõi mà bài E2E đang có trách nhiệm chứng minh!' },
        ],
        codeWalkthrough: {
          caption: 'Giả lập server /api/login gặp sự cố 500 để kiểm chứng UI hiển thị đúng thông báo lỗi:',
          code: `test('Giao diện không bị trắng trang và báo lỗi rõ khi API Login sập 500', async ({ page }) => {
  // Chặn trước khi thao tác: giả lập server đang quá tải trả mã 500
  await page.route('**/api/login', async (route) => {
    await route.fulfill({
      status: 500,
      json: { error: 'INTERNAL_ERROR', message: 'Hệ thống đang bảo trì, vui lòng thử lại!' },
    });
  });

  await page.goto('/');
  await page.getByLabel('Email').fill('admin@autobase.local');
  await page.getByLabel('Password').fill('Admin@123');
  await page.getByRole('button', { name: 'Sign in' }).click();

  // Kiểm chứng UI bắt lỗi 500 lịch sự đúng thiết kế
  await expect(page.getByRole('status')).toHaveText('Hệ thống đang bảo trì, vui lòng thử lại!');
});`,
        },
        antiPatterns: [
          {
            bad: 'Trong bài E2E kiểm tra luồng Đặt hàng thật, lại đi `page.route("**/api/orders", fulfill 200)` cho chạy nhanh.',
            good: 'Luồng Happy Path cốt lõi phải đi xuyên qua Backend + Database thật trên môi trường Staging/UAT.',
            reason: 'Nếu mock luôn API Đặt hàng ở bài E2E chính, ngày mai Backend sửa code làm sập API Đặt hàng thật thì bộ test của bạn vẫn báo XANH 100%!',
          },
          {
            bad: 'Gọi `await page.goto("/dashboard")` tải hết API xong xuôi rồi dòng dưới mới đăng ký `await page.route(...)`.',
            good: 'Luôn đăng ký `await page.route(...)` TRƯỚC lệnh `page.goto()` hoặc cú click gọi API đó.',
            reason: 'Đăng ký muộn thì các API khởi tạo lúc mở trang đã gọi thẳng lên server thật mất rồi.',
          },
        ],
        interviewQA: [
          {
            q: 'Trong kiểm thử với Playwright, khi nào bạn NÊN dùng page.route() để mock API và khi nào TUYỆT ĐỐI KHÔNG ĐƯỢC mock?',
            a: 'Em NÊN dùng `page.route()` khi cần test khả năng chịu lỗi của Frontend (giả lập lỗi `500`, `429 Rate Limit`, mạng đứt `abort()`) hoặc cô lập các dịch vụ bên thứ ba đắt đỏ/không ổn định (như cổng SMS, bản đồ). Ngược lại, em TUYỆT ĐỐI KHÔNG mock chính các API nghiệp vụ nội bộ mà bài E2E đang có mục tiêu xác thực tích hợp giữa Frontend và Backend.',
          },
        ],
      },
      myReport: null,
    },

    {
      id: 'C24',
      stageId: 'stage-4',
      level: 'senior',
      title: 'Browser API Mocking, page.clock, Service Workers & CDP',
      status: 'not_started',
      keywords: ['page.clock', 'page.addInitScript', 'page.exposeFunction', 'serviceWorkers: block', 'connectOverCDP'],
      oneLiner: 'Làm chủ thời gian trình duyệt (tua 30 phút trong 10 mili-giây) và kiểm soát các tầng ngầm nâng cao như PWA Service Worker và WebView2.',
      deepTheory: {
        analogy:
          'Nếu ứng dụng có tính năng "Sau 30 phút không di chuột sẽ tự khóa màn hình" hoặc "Flash Sale mở lúc đúng 00:00 đêm Giao Thừa", chẳng lẽ bài test phải ngồi chờ đủ 30 phút thật?! **`page.clock`** giống như chiếc đồng hồ thần kỳ cho phép bạn bấm tua nhanh kim đồng hồ trình duyệt vèo qua 30 phút chỉ trong 0.01 giây!',
        whyItMatters: [
          'Biến những kịch bản liên quan tới đếm ngược OTP, hết hạn phiên (session timeout), banner khuyến mãi theo khung giờ thành bài tự động hóa siêu nhanh và tất định 100%.',
          'Hiểu `serviceWorkers: "block"` và `connectOverCDP` giúp giải quyết những ca khó ở dự án PWA hoặc ứng dụng Desktop nhúng WebView2.',
        ],
        coreMechanics: [
          { term: 'page.clock (install / fastForward / setFixedTime)', detail: 'Đóng băng thời gian cố định hoặc tua nhanh `setTimeout` / `setInterval` / `Date.now()` bên trong trình duyệt.' },
          { term: 'page.addInitScript() & Object.defineProperty', detail: 'Ghi đè các API trình duyệt chỉ đọc (như `navigator.clipboard`, `Notification`, cảm biến) trước khi ứng dụng khởi chạy.' },
          { term: "use: { serviceWorkers: 'block' }", detail: 'Tắt Service Worker khi cần đảm bảo `page.route()` bắt được 100% request mạng trên ứng dụng PWA offline.' },
          { term: 'chromium.connectOverCDP()', detail: 'Kết nối Playwright điều khiển trực tiếp ứng dụng Desktop (Electron / Windows WebView2) qua cổng `--remote-debugging-port`.' },
        ],
        codeWalkthrough: {
          caption: 'Dùng page.clock tua nhanh thời gian chờ 600ms của nút Confirm Order diễn ra ngay lập tức:',
          code: `test('Tua nhanh bộ đếm setTimeout bằng page.clock', async ({ page }) => {
  // Cài đặt đồng hồ ảo trước khi mở trang
  await page.clock.install();
  await page.goto('/');

  await page.getByRole('button', { name: 'Prepare Submit (600ms delay)' }).click();

  // Tua thẳng qua 600ms ngay lập tức không cần chờ thời gian thực trôi qua!
  await page.clock.fastForward(600);

  await expect(page.getByRole('button', { name: 'Confirm Order' })).toBeEnabled();
});`,
        },
        antiPatterns: [
          {
            bad: 'Dùng `new Date()` thực tế của hệ thống khi test logic "Khuyến mãi cuối tuần" khiến thứ Bảy test xanh, thứ Hai test đỏ!',
            good: 'Cố định mốc thời gian bằng `await page.clock.setFixedTime(new Date("2026-12-12T10:00:00Z"))`.',
            reason: 'Bài test phụ thuộc đồng hồ thật sẽ trở thành quả bom hẹn giờ nổ đúng vào ngày đầu tháng hoặc năm nhuận.',
          },
          {
            bad: 'Gọi `page.evaluate()` sau `page.goto()` để mock biến khởi tạo mà app đã đọc ngay lúc tải trang.',
            good: 'Dùng `await page.addInitScript(...)` trước `page.goto()`.',
            reason: '`evaluate()` chạy quá muộn sau khi code khởi tạo của trang đã đọc giá trị gốc xong rồi.',
          },
        ],
        interviewQA: [
          {
            q: 'Làm thế nào bạn tự động hóa kịch bản "Hết hạn mã OTP sau 5 phút" hoặc "Tự đăng xuất sau 15 phút không tương tác" mà không làm chậm pipeline CI?',
            a: 'Em sử dụng API `page.clock` chính chủ của Playwright: gọi `await page.clock.install()` trước khi tải trang, thực hiện bước mở màn hình OTP/đăng nhập, sau đó gọi `await page.clock.fastForward("15:00")` để tua đồng hồ và các bộ đếm `setTimeout`/`Date.now()` của trình duyệt vượt qua 15 phút ngay lập tức, rồi kiểm chứng giao diện hiển thị trạng thái hết hạn.',
          },
        ],
      },
      myReport: null,
    },

    // ===================== CHẶNG 5 =====================
    {
      id: 'C25',
      stageId: 'stage-5',
      level: 'junior',
      title: 'Chẩn đoán & Triệt tiêu Flaky Tests (Retries & 5 Root Causes)',
      status: 'not_started',
      keywords: ['Flaky Test Triage', 'retries', 'retryStrategy: isolated', 'Race Condition', 'Data Collision'],
      oneLiner: 'Test lúc xanh lúc đỏ nguy hiểm hơn cả test không có — nắm trọn phác đồ 5 nguyên nhân gốc để chữa dứt điểm mọi bài test chập chờn.',
      deepTheory: {
        analogy:
          'Một chiếc chuông báo cháy cứ 3 hôm lại tự kêu rú lên giả 1 lần (**Flaky Test**) sẽ khiến cả tòa nhà chán chẳng buồn chạy nữa — đến hôm cháy thật mọi người cũng phớt lờ luôn! Tăng `retries: 5` giống như lấy băng dính bịt loa chuông lại chứ không sửa chập điện; đúng chuẩn là dùng `retries: 2` trên CI chỉ để **gắn thẻ bệnh nhân Flaky + thu hộp đen `trace.zip`** rồi mổ chữa tận gốc!',
        whyItMatters: [
          'Đây là câu hỏi thực chiến 100% người phỏng vấn đều hỏi để xem bạn đã từng đụng dự án thật hay chưa.',
          'Thuộc lòng 5 nhóm nguyên nhân gốc giúp bạn trả lời có hệ thống rõ ràng thay vì nói chung chung "do mạng lag".',
        ],
        coreMechanics: [
          { term: 'Thủ phạm #1: Non-retrying Checks & Thiếu await', detail: 'Dùng `expect(await loc.isVisible()).toBe(true)` hoặc quên `await` trước thao tác bất đồng bộ.' },
          { term: 'Thủ phạm #2: Đụng độ dữ liệu khi chạy song song', detail: '2 workers cùng sửa/xóa chung 1 tài khoản hoặc 1 mã sản phẩm cố định trên cùng thời điểm.' },
          { term: 'Thủ phạm #3: Race Condition UI Hydration / Network', detail: 'Click nút khi JS chưa gắn xong event listener, hoặc đặt `waitForResponse` sau lệnh `click()`.' },
          { term: 'Thủ phạm #4 & #5: Animation/Overlay & Thời gian thực', detail: 'Modal đóng chậm che nút bấm, hoặc dữ liệu phụ thuộc múi giờ/ngày giờ hệ thống không cố định.' },
          { term: 'Vai trò đúng của retries: 2 trên CI', detail: 'Playwright đánh dấu riêng trạng thái `Flaky` (vàng) khi fail lần 1 nhưng pass lần retry — đây là danh sách cần đưa vào backlog sửa ngay, không phải để lờ đi!' },
        ],
        codeWalkthrough: {
          caption: 'So sánh đoạn code chứa 3 mầm bệnh Flaky và bản phẫu thuật sạch bóng:',
          code: `// [BẢN ĐẦY BỆNH FLAKY - ĐỪNG VIẾT NHƯ NÀY]:
// page.getByLabel('New task').fill('Shared Name'); // Lỗi 1: Quên await + trùng tên cố định
// await page.getByRole('button', { name: 'Add task' }).click();
// await page.waitForTimeout(500);                  // Lỗi 2: Hard sleep hên xui
// expect(await page.getByRole('status').isVisible()).toBe(true); // Lỗi 3: Non-retrying check

// [BẢN SẠCH CHUẨN SDET - CHẠY 1.000 LẦN XANH CẢ 1.000]:
test('Thêm task ổn định tuyệt đối không bao giờ flaky', async ({ page }, testInfo) => {
  const uniqueTitle = \`Task-W\${testInfo.workerIndex}-\${Date.now()}\`;
  await page.goto('/');
  await page.getByLabel('New task').fill(uniqueTitle);
  await page.getByRole('button', { name: 'Add task' }).click();
  await expect(page.getByRole('status')).toHaveText(\`Added: \${uniqueTitle}\`);
});`,
        },
        antiPatterns: [
          {
            bad: 'Thấy CI hay đỏ vặt liền tăng `retries: 5` và `timeout: 120000` cho xanh bảng báo cáo.',
            good: 'Giữ `retries: 2` kèm `trace: "on-first-retry"`, mở `trace.zip` tìm đúng nguyên nhân thuộc nhóm nào trong 5 thủ phạm để sửa dứt điểm.',
            reason: 'Có thể chính ứng dụng thật đang bị bug Race Condition lúc được lúc mất mà việc tăng retry vô tình che giấu hộ bug đó!',
          },
          {
            bad: 'Tắt hoàn toàn chạy song song (`workers: 1`) suốt đời chỉ vì sợ các bài test đụng nhau.',
            good: 'Cô lập dữ liệu riêng cho từng bài test để chạy song song an toàn.',
            reason: '`workers: 1` làm thời gian phản hồi CI phình lên hàng giờ đồng hồ khi dự án lớn dần.',
          },
        ],
        interviewQA: [
          {
            q: 'Khi gặp một bài Flaky Test (lúc pass lúc fail trên CI), quy trình điều tra và cách khắc phục của bạn như thế nào?',
            a: 'Em không tăng sleep hay tăng retries để che lỗi mà làm theo 4 bước: (1) Tải `trace.zip` của lần fail đầu tiên mở bằng Trace Viewer soi DOM Before/After và tab Network; (2) Chạy lặp lại bài đó ở local bằng `--repeat-each=20` (hoặc kèm `--workers=4` và `CI=true`) để tái hiện; (3) Khoanh vùng theo 5 gốc rễ phổ biến: non-retrying assertion, thiếu `await`, tranh chấp dữ liệu song song, hydration/listener ordering, hoặc lệ thuộc thời gian; (4) Sửa tận gốc và chạy lại 20 vòng xanh tuyệt đối trước khi đóng ticket.',
          },
        ],
      },
      myReport: null,
    },

    {
      id: 'C26',
      stageId: 'stage-5',
      level: 'middle',
      title: 'Parallel Execution, Workers, Sharding & Locks',
      status: 'not_started',
      keywords: ['fullyParallel', 'workers', '--shard=1/4', 'blob Reporter', 'merge-reports', 'lock'],
      oneLiner: 'Phân biệt rõ "tăng số đầu bếp trong 1 bếp (Workers)" và "mở 4 gian bếp chạy cùng lúc (Sharding)" để cắt thời gian chạy CI xuống còn vài phút.',
      deepTheory: {
        analogy:
          '**`Workers`** giống như trong 1 căn bếp máy tính bạn thuê 4 đầu bếp đứng nấu 4 món cùng lúc (bị giới hạn bởi số nhân CPU/RAM của căn bếp đó). Khi có 1.000 món ăn mà 1 căn bếp không kham nổi, bạn dùng **`Sharding` (`--shard=1/4` .. `4/4`)**: chia thực đơn làm 4 phần cho **4 nhà hàng (4 máy ảo CI)** nấu đồng thời rồi gom hóa đơn lại bằng `merge-reports` — thời gian chờ giảm thẳng đi 4 lần!',
        whyItMatters: [
          'Câu hỏi hệ thống quen thuộc cho vị trí Middle/Senior: "Bộ test chạy 40 phút trên CI, em làm sao ép xuống dưới 10 phút?".',
          'Hiểu sự khác nhau giữa mặc định (chạy song song theo từng file) và `fullyParallel: true` (chạy song song từng hàm `test()` ngay trong cùng 1 file).',
        ],
        coreMechanics: [
          { term: 'workers & fullyParallel: true', detail: 'Mặc định Playwright chạy song song giữa các file khác nhau; bật `fullyParallel: true` giúp tách cả các bài `test()` trong cùng 1 file cho nhiều workers xử lý.' },
          { term: 'describe.configure({ mode: "serial" })', detail: 'Chỉ dùng hạn chế cho luồng đặc thù bắt buộc bước sau dựa vào bước trước (nếu bước 1 fail thì tự skip các bước sau).' },
          { term: 'Sharding (--shard=x/y) + blob + merge-reports', detail: 'Mỗi máy CI xuất báo cáo nhị phân nhẹ `reporter: [["blob"]]`, cuối pipeline 1 job gom tất cả lại thành 1 HTML Report thống nhất.' },
          { term: 'Resource Lock (1.63 / 1.65)', detail: 'Dùng `describe.configure({ lock: "shared-setting" })` khi chỉ có vài bài đụng tới cấu hình toàn cục để riêng nhóm đó xếp hàng mà không làm chậm phần còn lại.' },
        ],
        codeWalkthrough: {
          caption: 'Các lệnh CLI chia tải Sharding và gộp báo cáo chuẩn trên CI:',
          code: `// Máy CI Runner 1/4:
// npx playwright test --shard=1/4 --reporter=blob

// Máy CI Runner 2/4 .. 4/4:
// npx playwright test --shard=2/4 --reporter=blob

// Job cuối cùng gộp tất cả mảnh blob-report thành 1 báo cáo HTML duy nhất:
// npx playwright merge-reports --reporter=html ./all-blob-reports`,
        },
        antiPatterns: [
          {
            bad: 'Đặt `workers: 16` trên một máy ảo CI miễn phí chỉ có 2 vCPU và 4GB RAM.',
            good: 'Cấu hình `workers` vừa sức CPU/RAM của từng runner (thường 2–4 workers/máy trên CI) và mở rộng ngang bằng `--shard`.',
            reason: 'Quá nhiều trình duyệt tranh nhau 2 nhân CPU sẽ gây nghẽn cổ chai (thrashing), làm bài test chạy còn chậm hơn và timeout hàng loạt!',
          },
          {
            bad: 'Lạm dụng `mode: "serial"` cho tất cả các file test.',
            good: 'Mặc định thiết kế các bài test độc lập hoàn toàn với `fullyParallel: true`.',
            reason: 'Serial mode làm mất khả năng chia tải của workers và hễ bài đầu gãy là kéo sập cả chuỗi phía sau.',
          },
        ],
        interviewQA: [
          {
            q: 'Phân biệt `workers` và `--shard` trong Playwright. Nếu bộ 500 bài test đang chạy mất 45 phút trên CI, bạn tối ưu tốc độ bằng những cách nào?',
            a: '`workers` là số tiến trình chạy song song trên CÙNG một máy (giới hạn bởi CPU/RAM máy đó), còn `--shard=x/y` là chia danh sách test ra NHIỀU máy/container CI độc lập chạy đồng thời. Để kéo 45 phút xuống dưới 8 phút, em kết hợp 3 giải pháp: (1) Đổi bước chuẩn bị đăng nhập & tạo dữ liệu sang `storageState` + API Seeding thay vì bấm UI; (2) Bật `fullyParallel: true`; (3) Chia thành 4–6 shards trên CI xuất `blob` report rồi `merge-reports`.',
          },
        ],
      },
      myReport: null,
    },

    {
      id: 'C27',
      stageId: 'stage-5',
      level: 'middle',
      title: 'Kiểm tra tính độc lập thứ tự chạy với --shuffle & seed',
      status: 'not_started',
      keywords: ['--shuffle (1.64)', 'Shuffle Seed', 'Order Independence', 'Hidden State Leak'],
      oneLiner: 'Xáo trộn thứ tự bài test như xáo bộ bài Tây để bắt sống những bài test "ăn bám" dữ liệu do bài trước để lại.',
      deepTheory: {
        analogy:
          'Có những bài test số 2 quên tạo sản phẩm mà dùng luôn sản phẩm do bài test số 1 vừa tạo trước đó. Bình thường chạy theo bảng chữ cái A -> B thì luôn xanh mướt, nhưng hôm nào bạn chỉ chạy riêng bài B hoặc chia shard tách B sang máy khác là B chết ngay! Cờ **`--shuffle`** (từ Playwright 1.64) cố tình xáo trộn thứ tự chạy mỗi đêm để lật tẩy ngay những kẻ sống ký sinh này!',
        whyItMatters: [
          'Đảm bảo nguyên tắc vàng mỗi bài test tự chủ 100% từ dữ liệu đến trạng thái (`Self-contained Test`).',
          'Phân biệt rõ thuật ngữ **Shuffle Seed** (mã số ngẫu nhiên để tái hiện lại đúng thứ tự chạy vừa bị lỗi) với **Seed Data** (dữ liệu mồi ban đầu).',
        ],
        coreMechanics: [
          { term: 'npx playwright test --shuffle', detail: 'Xáo trộn ngẫu nhiên thứ tự chạy các file và bài test, đồng thời in ra mã số seed trên terminal (ví dụ `--shuffle=84721`).' },
          { term: 'Tái hiện chính xác: --shuffle=84721', detail: 'Khi phát hiện một thứ tự xáo bài làm lộ lỗi đụng độ dữ liệu, truyền lại đúng con số đó để chạy lại y hệt thứ tự vừa fail phục vụ debug.' },
          { term: 'Kết hợp trong Nightly CI Job', detail: 'Chạy `--shuffle` ở pipeline định kỳ hàng đêm là bài kiểm tra sức khỏe tuyệt vời cho tính cô lập của toàn bộ framework.' },
        ],
        codeWalkthrough: {
          caption: 'Chạy xáo trộn thứ tự phát hiện lỗi phụ thuộc ngầm và tái hiện bằng mã seed:',
          code: `// 1. Chạy xáo trộn ngẫu nhiên (Playwright sẽ in mã seed ra đầu log, vd: Seed: 41920):
// npx playwright test --shuffle

// 2. Chạy lại ĐÚNG thứ tự vừa gây lỗi ở máy local để sửa triệt để:
// npx playwright test --shuffle=41920`,
        },
        antiPatterns: [
          {
            bad: 'Đặt tên file `01-create-user.spec.ts`, `02-edit-user.spec.ts`, `03-delete-user.spec.ts` nối đuôi nhau dùng chung 1 user.',
            good: 'Mỗi file spec tự tạo dữ liệu riêng qua API Fixture và tự xóa sau khi hoàn thành.',
            reason: 'Đặt tên đánh số phụ thuộc nhau khiến không thể dùng Sharding hay chạy lại riêng lẻ bài đang fail (`--last-failed`).',
          },
          {
            bad: 'Lưu biến trạng thái dùng chung ở cấp module (`let createdOrderId: number;`) cho nhiều bài `test()` độc lập.',
            good: 'Truyền dữ liệu qua Custom Fixture test-scoped riêng cho từng bài.',
            reason: 'Khi bật `fullyParallel` hoặc `--shuffle`, bài đọc `createdOrderId` có thể chạy trước cả bài gán giá trị cho nó!',
          },
        ],
        interviewQA: [
          {
            q: 'Một bài test chạy riêng một mình thì fail, nhưng khi chạy cả thư mục từ đầu đến cuối thì lại pass. Nguyên nhân là gì và bạn phòng ngừa loại lỗi này trên toàn dự án ra sao?',
            a: 'Nguyên nhân chắc chắn là bài test đó bị thiếu bước khởi tạo tiền điều kiện (như dữ liệu hoặc trạng thái cấu hình) và đang vô tình thừa hưởng dữ liệu dư thừa do một bài test chạy trước để lại. Để sửa, em bổ sung bước seed dữ liệu độc lập vào Fixture của bài đó; và để phòng ngừa trên toàn dự án, em bật cờ `npx playwright test --shuffle` trong lịch chạy Nightly Regression để tự động phát hiện mọi sự phụ thuộc thứ tự ngầm.',
          },
        ],
      },
      myReport: null,
    },

    {
      id: 'C28',
      stageId: 'stage-5',
      level: 'middle',
      title: 'Visual Regression vs Aria Snapshot Testing',
      status: 'not_started',
      keywords: ['toHaveScreenshot()', 'mask / animations', 'toMatchAriaSnapshot()', 'Cross-OS Font Rendering'],
      oneLiner: 'Biết lúc nào cần so sánh từng điểm ảnh giao diện, lúc nào nên chụp khung xương cấu trúc Aria để không bị lệch font giữa Mac, Windows và Linux.',
      deepTheory: {
        analogy:
          '**`toHaveScreenshot()`** giống như so hai bức ảnh chụp từng milimet — phát hiện được cả nút bị lệch lề CSS hay vỡ layout, nhưng rất nhạy cảm (máy Windows và máy Linux vẽ nét chữ đậm nhạt khác nhau 1 xíu là báo đỏ!). Còn **`toMatchAriaSnapshot()`** giống như chụp "bản thiết kế khung xương YAML" (có đúng bảng 3 cột, 2 dòng, đủ nút Select không) — nhanh, nhẹ, lưu vào Git cực dễ đọc và chạy khớp 100% trên mọi hệ điều hành!',
        whyItMatters: [
          'Giúp bạn tránh bẫy triển khai Visual Testing bị fail giả hàng loạt trên CI do khác hệ điều hành hoặc do con trỏ nhấp nháy/đồng hồ chạy.',
          '`toMatchAriaSnapshot()` là vũ khí hiện đại cực mạnh của Playwright để kiểm tra nguyên một vùng giao diện lớn chỉ bằng vài dòng YAML sáng rõ.',
        ],
        coreMechanics: [
          { term: 'toHaveScreenshot(name, options)', detail: 'So sánh ảnh chụp pixel-by-pixel (hỗ trợ cả định dạng `.webp` nhẹ). Luôn bật `animations: "disabled"` và dùng `mask: [locator]` che các vùng ngày giờ/banner động.' },
          { term: 'Đồng bộ OS bằng Docker cho Pixel Diff', detail: 'Ảnh mẫu (baseline) cho `toHaveScreenshot` bắt buộc phải sinh từ cùng môi trường Linux Docker giống hệt máy chạy CI!' },
          { term: 'toMatchAriaSnapshot(yaml)', detail: 'Đối chiếu cây ngữ nghĩa Accessibility (vai trò, phân cấp, văn bản) không phụ thuộc màu sắc hay font rendering.' },
        ],
        codeWalkthrough: {
          caption: 'Kết hợp khéo léo cả Aria Snapshot cho cấu trúc bảng và Screenshot có che vùng động:',
          code: `test('Kiểm chứng toàn bộ cấu trúc bảng giá gọn gàng bằng Aria Snapshot', async ({ page }) => {
  await page.goto('/');

  // Kiểm tra nguyên cấu trúc bảng chỉ trong 1 lệnh, bền vững trên cả Windows, Mac và Linux!
  await expect(page.getByRole('table', { name: 'Plans table' })).toMatchAriaSnapshot(\`
    - table "Plans table":
      - rowgroup:
        - row "Plan Price Action"
      - rowgroup:
        - row /Starter \\\\$0/:
          - button "Select"
        - row /Pro \\\\$29/:
          - button "Select"
  \`);
});`,
        },
        antiPatterns: [
          {
            bad: 'Chụp ảnh mẫu `toHaveScreenshot --update-snapshots` trên laptop Windows/Mac rồi push lên Linux CI so sánh.',
            good: 'Sinh ảnh mẫu bên trong container Docker `mcr.microsoft.com/playwright` (hoặc qua CI job) để khớp 100% engine render font.',
            reason: 'Thuật toán khử răng cưa font chữ (anti-aliasing) của Windows ClearType, macOS và Ubuntu khác nhau ở cấp độ pixel.',
          },
          {
            bad: 'Chụp `toHaveScreenshot` toàn trang mà không che (`mask`) các vùng đồng hồ thời gian thực hoặc quảng cáo ngẫu nhiên.',
            good: 'Truyền `{ mask: [page.getByTestId("live-clock")], animations: "disabled" }` hoặc chỉ chụp riêng component cần kiểm tra.',
            reason: 'Chỉ cần chữ giây đồng hồ nhảy 1 số là bức ảnh lệch pixel báo fail ngay.',
          },
        ],
        interviewQA: [
          {
            q: 'Tại sao bài kiểm thử Visual Regression (toHaveScreenshot) rất hay pass ở máy cá nhân nhưng fail trên CI, và bạn khắc phục như thế nào?',
            a: 'Có 3 nguyên nhân chính: (1) Khác hệ điều hành giữa máy Dev (Mac/Windows) và máy CI (Linux) dẫn đến khác biệt render font chữ và thanh cuộn; (2) Hiệu ứng CSS animation hoặc con trỏ chuột đang nhấp nháy; (3) Dữ liệu động trên trang như thời gian/avatar. Cách khắc phục là tạo và chạy ảnh baseline thống nhất trong cùng Docker image chính chủ của Playwright, truyền `animations: "disabled"`, dùng `mask` che vùng động, và ưu tiên `toMatchAriaSnapshot()` cho các bài chỉ cần bảo vệ cấu trúc ngữ nghĩa.',
          },
        ],
      },
      myReport: null,
    },

    {
      id: 'C29',
      stageId: 'stage-5',
      level: 'middle',
      title: 'Device Emulation & Accessibility Testing (a11y)',
      status: 'not_started',
      keywords: ['devices["iPhone 15"]', 'viewport / isMobile', 'locale / timezoneId', 'colorScheme', '@axe-core/playwright'],
      oneLiner: 'Kiểm thử giao diện di động, chế độ ban đêm, đa múi giờ và rà quét lỗi trợ năng WCAG tự động chỉ bằng vài dòng cấu hình.',
      deepTheory: {
        analogy:
          '**Device Emulation** giống như buồng mô phỏng khí hậu cho ứng dụng web: chỉ trong 1 giây bạn đặt trang web vào màn hình nhỏ của iPhone 15, chỉnh đồng hồ sang múi giờ Tokyo, đổi ngôn ngữ sang tiếng Nhật và bật giao diện Tối. Kết hợp thêm máy quét **`@axe-core/playwright`** để bắt ngay các lỗi ô nhập thiếu nhãn hoặc chữ quá mờ khó đọc!',
        whyItMatters: [
          'Đảm bảo ứng dụng Responsive tốt trên Mobile (không bị vỡ khung, tràn ngang hay nút bị che khuất) ngay trong pipeline tự động.',
          'Kiểm thử Accessibility (WCAG) đang là tiêu chuẩn bắt buộc ở nhiều thị trường quốc tế (EU/US) và gắn liền trực tiếp với triết lý `getByRole` của Playwright.',
        ],
        coreMechanics: [
          { term: '...devices["Pixel 7"] / ["iPhone 15"]', detail: 'Mô phỏng trọn gói kích thước `viewport`, `userAgent`, `deviceScaleFactor` và `hasTouch: true`.' },
          { term: 'Context Emulation (locale, timezoneId, colorScheme)', detail: 'Giả lập múi giờ, ngôn ngữ, chế độ `dark`/`light`, tọa độ GPS `geolocation` ngay trên từng `BrowserContext`.' },
          { term: '@axe-core/playwright (WCAG Audit)', detail: 'Thư viện chuẩn công nghiệp quét toàn trang phát hiện vi phạm trợ năng (thiếu alt ảnh, thiếu label form, tương phản màu kém).' },
        ],
        codeWalkthrough: {
          caption: 'Kiểm thử giao diện Mobile Responsive không bị tràn ngang và bật chế độ Dark Mode:',
          code: `import { test, expect, devices } from '@playwright/test';

// Áp dụng cấu hình điện thoại di động & giao diện tối cho nhóm bài test này
test.use({
  ...devices['iPhone 14'],
  colorScheme: 'dark',
  locale: 'vi-VN',
  timezoneId: 'Asia/Ho_Chi_Minh',
});

test('Trang chủ hiển thị gọn trên màn hình điện thoại không bị vỡ tràn ngang', async ({ page }) => {
  await page.goto('/');

  // Kiểm tra thực tế không có thanh cuộn ngang thừa trên màn hình hẹp 390px
  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  expect(hasHorizontalOverflow).toBe(false);
});`,
        },
        antiPatterns: [
          {
            bad: 'Khẳng định Emulation trên máy tính thay thế được 100% việc kiểm thử trên điện thoại thật.',
            good: 'Dùng Emulation trên CI để bắt 90% lỗi CSS Responsive/Layout nhanh mỗi ngày, và kiểm tra bổ sung các luồng đặc thù phần cứng (Camera, GPU yếu, bàn phím ảo iOS thật) trên thiết bị thật/BrowserStack.',
            reason: 'WebKit desktop mô phỏng gần sát Mobile Safari nhưng không mô phỏng hoàn toàn giới hạn bộ nhớ RAM hay cử chỉ hệ điều hành iOS vật lý.',
          },
          {
            bad: 'Đổi múi giờ của cả máy chủ CI bằng lệnh hệ điều hành ảnh hưởng đến các tiến trình khác.',
            good: 'Đặt `timezoneId: "America/New_York"` gọn nhẹ ở cấp `BrowserContext` hoặc `test.use()`.',
            reason: 'Hai bài test chạy song song có thể giả lập 2 múi giờ khác nhau cùng lúc mà không ảnh hưởng tới nhau.',
          },
        ],
        interviewQA: [
          {
            q: 'Giả lập thiết bị di động (Device Emulation) trong Playwright kiểm tra được những gì và có giới hạn nào so với thiết bị vật lý thật?',
            a: 'Device Emulation mô phỏng rất tốt kích thước viewport, tỷ lệ DPI, User-Agent, sự kiện cảm ứng (`hasTouch`), chế độ tối, GPS và múi giờ — giúp bắt tự động hầu hết lỗi vỡ giao diện Responsive và luồng điều hướng mobile trên CI với chi phí thấp. Tuy nhiên nó vẫn chạy trên nhân trình duyệt máy tính nên không thay thế hoàn toàn thiết bị thật khi cần đo hiệu năng CPU/RAM di động, hành vi bàn phím ảo che ô input trên iOS hay tích hợp phần cứng sâu.',
          },
        ],
      },
      myReport: null,
    },

    // ===================== CHẶNG 6 =====================
    {
      id: 'C30',
      stageId: 'stage-6',
      level: 'junior',
      title: 'Git Workflow cho QA & Chiến lược tách PR Smoke vs Nightly Regression',
      status: 'not_started',
      keywords: ['Git Feature Branch', 'Pull / Merge Request', 'Merge Conflict', 'PR Smoke Gate', 'Nightly Regression'],
      oneLiner: 'Làm việc nhóm mượt mà trên Git không sợ đè code đồng nghiệp và thiết kế phễu chạy CI 2 tầng vừa nhanh vừa chắc.',
      deepTheory: {
        analogy:
          'Làm việc chung kho code Git giống như viết chung một cuốn sách: không ai cầm bút gạch xóa thẳng vào bản in gốc (`main`), mà mỗi người photo ra bản nháp riêng (`feature/add-checkout-test`), viết xong nhờ đồng đội đọc soát lỗi (**Pull Request**) rồi mới ghép vào bản gốc. Và khi kiểm tra mỗi PR, ta chỉ cho chạy đội phản ứng nhanh **`@smoke` (<5 phút)** thay vì bắt Developer ngồi đợi 1 tiếng!',
        whyItMatters: [
          'Đi phỏng vấn Junior Automation rất hay gặp câu: "Em làm việc với Git hàng ngày như thế nào? Khi bị Merge Conflict ở file Page Object em xử lý sao?".',
          'Biết tách **PR Smoke** và **Scheduled Nightly Regression** là kiến thức nền tảng về vận hành CI/CD.',
        ],
        coreMechanics: [
          { term: 'Quy trình Git chuẩn 5 bước của QA', detail: '`git switch main && git pull` -> `git switch -c test/c02-isolation` -> viết code & chạy pass local -> `git commit` rõ nghĩa -> mở **Pull Request (PR)** chờ CI xanh & đồng nghiệp review.' },
          { term: 'Xử lý Merge Conflict trong Repo Test', detail: 'Xảy ra khi 2 QA cùng thêm hàm mới vào cuối 1 file Page Object. Kéo `main` mới nhất về nhánh mình (`git pull origin main`), giữ lại cả 2 hàm hợp lệ, chạy `npm test` xanh rồi mới push lên.' },
          { term: 'Tầng 1 — PR Smoke Gate (< 5 phút)', detail: 'Chạy tự động trên mỗi PR: chỉ lọc `--grep @smoke` trên `chromium` để bắt lỗi vỡ luồng sống còn ngay lập tức.' },
          { term: 'Tầng 2 — Scheduled / Nightly Regression', detail: 'Chạy theo lịch ban đêm (cron): chạy toàn bộ hàng trăm bài trên cả 3 trình duyệt (`Chromium`, `Firefox`, `WebKit`) kèm `--shuffle`.' },
        ],
        codeWalkthrough: {
          caption: 'Các lệnh Git hàng ngày của QA và cách tách lệnh chạy Smoke vs Full Regression:',
          code: `# 1. Quy trình Git sạch mỗi khi bắt đầu viết test cho ticket mới:
git switch main
git pull origin main
git switch -c test/JIRA-108-checkout-smoke

# 2. Lệnh gắn ở Job kiểm tra Pull Request (nhanh gọn < 5 phút):
npx playwright test --project=chromium --grep @smoke

# 3. Lệnh gắn ở Job chạy định kỳ mỗi đêm (đầy đủ 3 trình duyệt + kiểm tra độc lập thứ tự):
npx playwright test --shuffle`,
        },
        antiPatterns: [
          {
            bad: 'Push thẳng code test chưa chạy thử lên nhánh `main` hoặc dùng `git push --force` trên nhánh dùng chung.',
            good: 'Luôn đi qua nhánh riêng + mở Pull Request có job CI chạy kiểm chứng tự động.',
            reason: 'Một dòng lỗi cú pháp TypeScript đẩy thẳng vào `main` sẽ làm tê liệt toàn bộ pipeline của cả đội Development!',
          },
          {
            bad: 'Bắt mọi Pull Request nhỏ của Developer phải chạy hết 800 bài E2E trên cả 3 trình duyệt mất 50 phút.',
            good: 'Chỉ gác cổng PR bằng 20–30 bài `@smoke` quan trọng nhất (<5 phút), dồn bộ đầy đủ sang lịch chạy định kỳ hoặc trước khi cắt nhánh Release.',
            reason: 'Pipeline PR quá chậm làm nghẽn tiến độ làm việc khiến cả đội tìm cách tắt bỏ luôn cổng kiểm thử.',
          },
        ],
        interviewQA: [
          {
            q: 'Bạn tổ chức làm việc nhóm trên Git khi viết Automation như thế nào, và tại sao trên CI cần tách riêng job Smoke với job Regression?',
            a: 'Mỗi khi viết test mới em đều kéo `main` mới nhất về, tách nhánh `test/<ticket-id>`, chạy pass local rồi mở Pull Request để chạy lint/smoke check và nhờ team review (nếu có conflict ở file POM chung thì kéo `main` về gộp giữ đủ các locator/method rồi chạy lại test xác nhận). Trên CI, em tách riêng **PR Smoke** (`--grep @smoke` trên Chromium chạy dưới 5 phút) để phản hồi nhanh cho Developer, còn bộ **Full Cross-browser Regression** chạy theo lịch hàng đêm để vừa đảm bảo tốc độ giao hàng vừa giữ độ phủ sâu.',
          },
        ],
      },
      myReport: null,
    },

    {
      id: 'C31',
      stageId: 'stage-6',
      level: 'junior',
      title: 'Bảo toàn Artifacts (if: always) & Quy trình 5 bước cứu CI đỏ',
      status: 'not_started',
      keywords: ['if: always()', 'when: always', 'upload-artifact', 'CI=true Local Repro', '5-Step CI Triage'],
      oneLiner: 'Đừng để pipeline báo đỏ mà vào xem lại không có nổi một bức ảnh hay file trace — dòng cấu hình nhỏ cứu bạn khỏi cảnh debug mù.',
      deepTheory: {
        analogy:
          'Mặc định trên GitHub Actions / GitLab CI, ngay khi bước `npx playwright test` có 1 bài bị fail (trả mã lỗi khác 0), hệ thống sẽ **cúp cầu dao dừng khẩn cấp** toàn bộ các bước bên dưới! Nếu bước "Cất giữ hộp đen báo cáo & `trace.zip`" nằm bên dưới mà không gắn công tắc ưu tiên **`if: always()`**, bạn sẽ rơi vào cảnh máy bay gặp sự cố mà hộp đen bị vứt lại không mang về!',
        whyItMatters: [
          'Lỗi quên `if: always()` / `when: always` là câu hỏi bắt bệnh cấu hình CI cực kỳ thực tế.',
          'Có sẵn quy trình 5 bước bình tĩnh xử lý khi CI đỏ giúp bạn trả lời phỏng vấn mạch lạc, chuyên nghiệp.',
        ],
        coreMechanics: [
          { term: 'GitHub Actions: if: always() (hoặc !cancelled())', detail: 'Đặt ở step `actions/upload-artifact@v4` để luôn tải `playwright-report/` và `test-results/` lên dù bước chạy test phía trên vừa pass hay fail.' },
          { term: 'GitLab CI: artifacts: when: always', detail: 'Tương tự bên GitLab CI, mặc định chỉ lưu artifact khi job `on_success` — bắt buộc khai báo `when: always` + `expire_in: 7 days`.' },
          { term: 'Quy trình 5 bước khi thấy CI báo đỏ', detail: '1. Đọc log lỗi tóm tắt -> 2. Tải artifact mở `show-trace` -> 3. Tái hiện ở máy cá nhân với `CI=true` -> 4. So sánh môi trường (`BASE_URL`/data/secrets) -> 5. Phân loại đúng lỗi của App, của Env hay của Script Test.' },
        ],
        codeWalkthrough: {
          caption: 'Đoạn cấu hình GitHub Actions chuẩn không bao giờ làm mất báo cáo và trace khi test đỏ:',
          code: `# .github/workflows/playwright.yml
- name: Run Smoke Tests
  run: npx playwright test --grep @smoke

- name: Upload HTML Report & Trace Artifacts
  if: always() # <-- SỐNG CÒN: Thiếu dòng này là khi test fail sẽ không upload gì cả!
  uses: actions/upload-artifact@v4
  with:
    name: playwright-report
    path: |
      playwright-report/
      test-results/
    retention-days: 7`,
        },
        antiPatterns: [
          {
            bad: 'Thấy CI đỏ là bấm nút "Re-run jobs" ngay lập tức cho tới khi nó xanh mà không tải trace về xem.',
            good: 'Tải artifact của lần đỏ đầu tiên về mở Trace Viewer xác định rõ là bug sản phẩm chập chờn hay lỗi test.',
            reason: 'Bấm chạy lại mù quáng có thể xóa mất dấu vết của một lỗi Race Condition thật sự nghiêm trọng trên sản phẩm.',
          },
          {
            bad: 'Để cấu hình `open: "always"` cho HTML Reporter khi chạy trên máy chủ CI không có giao diện màn hình.',
            good: 'Cấu hình `reporter: [["html", { open: "never" }]]` (hoặc mặc định tự tắt khi `CI=true`).',
            reason: '`open: "always"` mở web server chờ người xem làm treo cứng tiến trình CI không kết thúc được job!',
          },
        ],
        interviewQA: [
          {
            q: 'Pipeline kiểm thử tối qua bị fail 2 bài, nhưng sáng nay bạn vào trang CI kiểm tra thì mục Artifacts hoàn toàn trống rỗng không có report hay trace. Nguyên nhân do đâu?',
            a: 'Có 2 chỗ cần kiểm tra ngay: Thứ nhất là trong file cấu hình CI (GitHub Actions / GitLab CI), bước upload artifact bị thiếu điều kiện `if: always()` hoặc `when: always`, nên khi bước chạy test trả về mã lỗi exit code 1 thì bước upload bị bỏ qua. Thứ hai là kiểm tra `playwright.config.ts` xem đã bật `trace: "on-first-retry"` (kèm `retries >= 1`) hoặc `"retain-on-failure"` chưa.',
          },
        ],
      },
      myReport: null,
    },

    {
      id: 'C32',
      stageId: 'stage-6',
      level: 'middle',
      title: 'Đa môi trường (BASE_URL), Docker Pinning & Quản lý CI Secrets',
      status: 'not_started',
      keywords: ['process.env.BASE_URL', 'mcr.microsoft.com/playwright', 'npm ci', 'CI Secrets', 'Prod Read-only'],
      oneLiner: 'Chạy cùng một bộ code test trên Local, Staging và Production an toàn tuyệt đối mà không lộ mật khẩu hay lệch phiên bản trình duyệt.',
      deepTheory: {
        analogy:
          'Bộ test của bạn giống như chiếc xe lưu động có thể chạy trên đường tập lái (`Local`), đường thử nghiệm (`Staging`) và đường cao tốc thật (`Production`). Biến môi trường `BASE_URL` là tay lái chuyển làn; **Docker Image Pinning** đảm bảo mặt đường ở máy CI giống hệt quy chuẩn; còn **CI Secrets** là két sắt giấu chìa khóa để không ai nhìn trộm được qua camera hành trình (`Trace Viewer`)!',
        whyItMatters: [
          'Lệch phiên bản giữa gói `@playwright/test` trong `package.json` và Docker image `mcr.microsoft.com/playwright` là lỗi làm sập cả pipeline rất phổ biến khi nâng cấp.',
          'Hiểu kỷ luật bảo mật Secrets và chế độ Read-only trên Production là dấu hiệu của kỹ sư có ý thức vận hành thực tế cao.',
        ],
        coreMechanics: [
          { term: 'Động hóa baseURL qua process.env', detail: 'Trong test chỉ viết đường dẫn tương đối `await page.goto("/checkout")`; URL gốc được điều khiển bởi `process.env.BASE_URL ?? "http://127.0.0.1:4173"`.' },
          { term: 'npm ci + Pin cứng Docker Image Tag', detail: 'Trên CI luôn dùng `npm ci` (cài chính xác theo `package-lock.json`) và ghim tag image `mcr.microsoft.com/playwright:v1.65.2-noble` khớp y hệt version Playwright.' },
          { term: 'Bảo vệ CI Secrets khỏi Log & Trace', detail: 'Truyền mật khẩu/token qua GitHub/GitLab Masked Secrets (`process.env.E2E_ADMIN_PASS`), tuyệt đối không `console.log(process.env)`.' },
          { term: 'Quy tắc chạy trên Production', detail: 'Trên Production chỉ chạy nhóm `@prod-smoke` thuần đọc (Read-only), tuyệt đối skip các bài tạo đơn rác hoặc xóa dữ liệu.' },
        ],
        codeWalkthrough: {
          caption: 'Cấu hình đa môi trường linh hoạt và khóa an toàn khi chạy trên Production:',
          code: `// playwright.config.ts
import { defineConfig } from '@playwright/test';

const ENV = process.env.TEST_ENV || 'local';
const URL_MAP: Record<string, string> = {
  local: 'http://127.0.0.1:4173',
  staging: 'https://staging.autobase.example.com',
  prod: 'https://autobase.example.com',
};

export default defineConfig({
  // Trên prod chỉ cho phép chạy các bài được gắn rõ nhãn @prod-readonly
  grep: ENV === 'prod' ? /@prod-readonly/ : undefined,
  use: {
    baseURL: process.env.BASE_URL || URL_MAP[ENV],
  },
});`,
        },
        antiPatterns: [
          {
            bad: 'Viết cứng `await page.goto("https://staging.myapp.com/login")` rải rác trong 100 file `.spec.ts`.',
            good: 'Cấu hình `baseURL` tập trung 1 chỗ trong `playwright.config.ts` và dùng `page.goto("/login")`.',
            reason: 'Hardcode URL khiến bạn không thể chuyển bộ test sang chạy thử trên môi trường Dev hay Local PR preview.',
          },
          {
            bad: 'Dùng tag Docker `mcr.microsoft.com/playwright:latest` trên CI.',
            good: 'Ghim chính xác phiên bản `mcr.microsoft.com/playwright:v1.65.2-noble` đồng bộ với `package.json`.',
            reason: 'Khi Microsoft phát hành bản mới vào sáng hôm sau, `:latest` tự tải trình duyệt mới không khớp với bản `@playwright/test` trong repo gây lỗi "Executable doesn\'t exist" ngay lập tức!',
          },
        ],
        interviewQA: [
          {
            q: 'Điều gì xảy ra nếu bạn nâng cấp gói @playwright/test trong package.json nhưng quên cập nhật phiên bản Docker image trên CI? Và làm sao quản lý tài khoản test an toàn trên CI?',
            a: 'Mỗi phiên bản `@playwright/test` yêu cầu một bản build browser binary (Chromium/Firefox/WebKit) tương ứng. Nếu nâng package mà giữ Docker image cũ, CI sẽ báo lỗi thiếu browser executable (hoặc phải tốn thêm nhiều phút tải lại browser mỗi lần chạy). Về bảo mật tài khoản, em lưu thông tin nhạy cảm trong CI Masked Secrets, nạp qua `process.env`, đưa `.env` và `.auth/` vào `.gitignore`, đồng thời không bao giờ in token ra console log.',
          },
        ],
      },
      myReport: null,
    },

    {
      id: 'C33',
      stageId: 'stage-6',
      level: 'senior',
      title: 'GitLab CI nâng cao trong Enterprise (rules, needs, resource_group)',
      status: 'not_started',
      keywords: ['workflow:rules', 'needs (DAG)', 'resource_group', 'Account Slot Pool', 'Environment Contention'],
      oneLiner: 'Giải bài toán hóc búa của công ty lớn: 10 lập trình viên cùng mở Merge Request chạy test một lúc mà không đá văng tài khoản UAT của nhau.',
      deepTheory: {
        analogy:
          'Trên môi trường UAT dùng chung Database, nếu chỉ có 1 tài khoản `seller_vip` mà 5 pipeline của 5 lập trình viên cùng lao vào chạy test một lúc: pipeline A đang thêm 2 món vào giỏ hàng thì pipeline B nhảy vào bấm "Xóa sạch giỏ hàng" -> cả hai cùng nổ tung! **`resource_group`** kết hợp **Pool chia Slot tài khoản** trong GitLab CI giống như hệ thống phát thẻ số thứ tự vào phòng thử đồ: ai giữ thẻ `slot_1` thì dùng riêng tài khoản số 1, hết phòng thì pipeline tiếp theo tự động xếp hàng trật tự!',
        whyItMatters: [
          'Đây là bài toán thực tế phân biệt rõ trình độ Senior Automation Architect khi vận hành CI quy mô doanh nghiệp.',
          'Nắm vững `workflow:rules` và `needs` giúp tránh lỗi kinh điển "sau khi sửa file `.gitlab-ci.yml` để tối ưu MR thì mất tiêu luôn job chạy lịch hàng đêm!".',
        ],
        coreMechanics: [
          { term: 'resource_group: uat-slot-1', detail: 'Tính năng nguyên bản của GitLab CI đảm bảo tại một thời điểm chỉ có duy nhất 1 job thuộc cùng `resource_group` được chạy, các job khác tự chuyển sang trạng thái chờ an toàn.' },
          { term: 'Account Slot Pool (Cấp phát tài khoản theo biến)', detail: 'Chuẩn bị sẵn 4–5 tài khoản UAT độc lập (`seller_slot_1`..`5`) để tăng thông lượng chạy song song nhiều pipeline mà không chạm dữ liệu nhau.' },
          { term: 'workflow:rules vs Job rules', detail: 'Cẩn thận khi viết `rules: - if: $CI_PIPELINE_SOURCE == "merge_request_event"` mà quên thêm nhánh cho `$CI_PIPELINE_SOURCE == "schedule"` khiến job Regression ban đêm không bao giờ được kích hoạt!' },
          { term: 'needs (Directed Acyclic Graph)', detail: 'Cho phép job gộp báo cáo hoặc job chạy chính bắt đầu ngay khi job phụ thuộc xong mà không phải chờ cả stage trước hoàn tất.' },
        ],
        codeWalkthrough: {
          caption: 'Mẫu cấu hình GitLab CI chống đụng độ tài khoản UAT và hỗ trợ đủ cả MR lẫn Schedule:',
          code: `# .gitlab-ci.yml (Trích đoạn chuẩn Enterprise)
e2e-uat-smoke:
  image: mcr.microsoft.com/playwright:v1.65.2-noble
  resource_group: uat-account-slot-1 # Khóa chống 2 pipeline giẫm lên cùng 1 tài khoản UAT
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
    - if: $CI_PIPELINE_SOURCE == "schedule"
  script:
    - npm ci
    - npx playwright test --grep @smoke
  artifacts:
    when: always
    paths:
      - playwright-report/
      - test-results/
    expire_in: 7 days`,
        },
        antiPatterns: [
          {
            bad: 'Dùng từ khóa cũ `only / except` trộn lẫn với `rules` mới trong GitLab CI.',
            good: 'Chuẩn hóa thống nhất sang `workflow:rules` và `rules` tường minh cho từng nguồn sự kiện (`merge_request_event`, `schedule`, `web`).',
            reason: '`only/except` đã ngừng phát triển và rất dễ gây hành vi tạo trùng 2 pipelines (Duplicate pipelines) trên cùng một lần push.',
          },
          {
            bad: 'Cho hàng chục pipeline MR cùng dùng chung 1 tài khoản test có trạng thái giỏ hàng/cài đặt thay đổi liên tục mà không có cơ chế khóa hoặc tách tài khoản.',
            good: 'Kết hợp dữ liệu động độc lập hoặc phân bổ theo `resource_group` / Account Pool.',
            reason: 'Tranh chấp trạng thái môi trường dùng chung là nguyên nhân gây mất niềm tin lớn nhất vào hệ thống CI.',
          },
        ],
        interviewQA: [
          {
            q: 'Khi nhiều Merge Requests cùng kích hoạt chạy E2E trên chung một môi trường Staging làm các bài test liên tục hỏng dữ liệu của nhau, bạn giải quyết như thế nào?',
            a: 'Em giải quyết ở 2 tầng: Tầng thiết kế test thì tách dữ liệu động riêng cho từng lần chạy (mỗi bài tự tạo đơn hàng/sản phẩm mới qua API thay vì sửa dữ liệu cố định). Còn với những luồng bắt buộc thao tác trên cấu hình toàn cục hoặc số lượng tài khoản cấp quyền có hạn (như cổng đối tác UAT), em sử dụng `resource_group` trên GitLab CI kết hợp chia Pool các slot tài khoản (`uat_slot_1..N`) để điều phối tuần tự an toàn, không bao giờ để 2 pipeline sửa cùng một tài khoản tại cùng thời điểm.',
          },
        ],
      },
      myReport: null,
    },

    // ===================== CHẶNG 7 =====================
    {
      id: 'C34',
      stageId: 'stage-7',
      level: 'middle',
      title: 'Bộ ba AI: Playwright MCP vs Playwright CLI vs WebMCP',
      status: 'not_started',
      keywords: ['@playwright/mcp', '@playwright/cli', 'page.webmcp (1.64)', 'Explore -> Generate -> CI'],
      oneLiner: 'Ứng dụng AI thông minh để rút ngắn 3 lần thời gian viết test, nhưng hiểu rõ vì sao AI không thay thế bộ chạy Playwright Test trên CI.',
      deepTheory: {
        analogy:
          '**`Playwright MCP` / `Playwright CLI`** giống như "Kiến trúc sư AI đi khảo sát công trình giúp bạn và vẽ sẵn bản thiết kế code `.spec.ts`". Một khi đã có bản code chuẩn rồi, hàng ngày trên dây chuyền nhà máy CI chúng ta cho chạy **máy dập tự động `npx playwright test`** (chạy mất 2 giây, kết quả ổn định 100%, tốn 0 đồng tiền token AI) chứ không thuê Kiến trúc sư ngồi suy nghĩ bấm lại từng nút mỗi ngày!',
        whyItMatters: [
          'Các buổi phỏng vấn hiện đại rất thích hỏi quan điểm của bạn về việc kết hợp AI Agent (Claude Code, Cursor, Antigravity) vào quy trình Automation.',
          'Phân biệt rõ 3 công nghệ mang chữ MCP/CLI của hệ sinh thái Playwright mới nhất giúp bạn ghi điểm cập nhật công nghệ cực mạnh.',
        ],
        coreMechanics: [
          { term: 'Playwright MCP (@playwright/mcp)', detail: 'Server chuẩn Model Context Protocol cho phép AI mở trình duyệt khám phá luồng nghiệp vụ trực tiếp qua cây Accessibility Snapshot.' },
          { term: 'Playwright CLI (@playwright/cli)', detail: 'Giao diện dòng lệnh chính chủ Microsoft tối ưu riêng cho Coding Agents với chi phí token cực thấp và bộ Agent Skills đi kèm.' },
          { term: 'WebMCP (page.webmcp — Playwright 1.64+)', detail: 'Tiêu chuẩn mới nơi chính ứng dụng web chủ động đăng ký các hàm công cụ (tools) trên trình duyệt cho AI/test gọi trực tiếp.' },
          { term: 'Chu trình chuẩn 3 bước QA + AI', detail: 'Bước A: AI Explore trang sống -> Bước B: Sinh code `.spec.ts` tuân theo POM/Fixtures -> Bước C: Chạy tất định bằng `Playwright Test` trên CI.' },
        ],
        codeWalkthrough: {
          caption: 'Sự phân tách rõ ràng giữa bước dùng AI khám phá/sinh code và bước thực thi tất định trên CI:',
          code: `# Giai đoạn 1 (Tại máy QA): Dùng Agent + Playwright MCP / CLI khám phá trang & sinh file spec chuẩn POM
# npx @playwright/mcp@latest

# Giai đoạn 2 (Review & Chuẩn hóa): Kiểm tra bằng ESLint / Docs Validator và chạy thử local
npm run docs:validate
npx playwright test practice/01-fundamentals/c01-exercise.spec.ts

# Giai đoạn 3 (Trên CI/CD): Chạy Playwright Test thuần túy — Nhanh, Tất định, 0 tốn Token LLM!
npx playwright test --grep @smoke`,
        },
        antiPatterns: [
          {
            bad: 'Định thay thế toàn bộ lệnh `npx playwright test` trên CI bằng việc gọi LLM tự suy nghĩ và bấm trình duyệt lại từ đầu ở mỗi lần commit.',
            good: 'Dùng AI để tăng tốc viết và bảo trì code Playwright, còn CI thực thi bằng code TypeScript tất định.',
            reason: 'Cho LLM chạy trực tiếp trên mỗi PR vừa chậm gấp hàng chục lần, tốn kém chi phí API token lớn, vừa thiếu tính tất định (non-deterministic).',
          },
          {
            bad: 'Copy nguyên xi code nháp do AI sinh ra vào dự án mà không đặt trong kiến trúc POM/Fixtures của team.',
            good: 'Hướng dẫn AI qua `AGENTS.md` và `SKILL.md` để AI tái sử dụng đúng `base.fixture.ts` và Page Objects sẵn có.',
            reason: 'Không có khuôn khổ kiến trúc, AI sẽ tạo hàng loạt code trùng lặp rất khó bảo trì.',
          },
        ],
        interviewQA: [
          {
            q: 'Với sự ra đời của Playwright MCP và các AI Browser Agents, chúng ta có còn cần viết và duy trì bộ code Playwright Test truyền thống trên CI nữa không?',
            a: 'Chắc chắn vẫn cần ạ. Playwright MCP và AI Agents đóng vai trò cực kỳ hiệu quả ở khâu **Khám phá giao diện (Exploration), Sinh khung test ban đầu (Test Generation) và Hỗ trợ chẩn đoán lỗi**. Tuy nhiên ở khâu **Thực thi cổng chất lượng trên CI/CD**, code `Playwright Test` truyền thống vẫn là tiêu chuẩn bắt buộc nhờ 3 yếu tố: tốc độ thực thi tính bằng giây, tính tất định tuyệt đối (deterministic) và không phát sinh chi phí token LLM lặp lại trên hàng trăm PR mỗi ngày.',
          },
        ],
      },
      myReport: null,
    },

    {
      id: 'C35',
      stageId: 'stage-7',
      level: 'middle',
      title: 'Accessibility Snapshot (ref) vs Vision Mode & Guardrails',
      status: 'not_started',
      keywords: ['Accessibility Tree Snapshot', 'Ephemeral ref (e12)', '--caps=vision', 'SKILL.md Guardrails'],
      oneLiner: 'Hiểu cách mắt AI đọc trang web qua cây ngữ nghĩa và cách dựng "lan can an toàn" để AI luôn viết code sạch như Senior.',
      deepTheory: {
        analogy:
          'Khi AI đọc trang web qua **Accessibility Snapshot**, hệ thống đánh số thứ tự tạm thời cho từng nút trên trang lúc đó là `ref=e12`, `ref=e13` (giống số ghế tạm phát theo lượt khách đứng xếp hàng). Lượt sau có thêm 1 dòng thông báo chèn lên đầu là toàn bộ số thứ tự nhảy lệch đi ngay! Vì vậy `ref` chỉ dùng để AI bấm trực tiếp lúc đang dò đường, còn khi ghi vào file `.spec.ts` bắt buộc phải đổi sang tên thật `getByRole("button", { name: "Sign in" })`!',
        whyItMatters: [
          'Tránh lỗi sơ đẳng đem mã tạm `ref` lưu vào bài test hoặc bật chụp ảnh Vision tràn lan làm chậm và tốn gấp 10 lần token.',
          'Biết cách dùng `SKILL.md` + `AGENTS.md` để chuẩn hóa quy tắc viết test cho AI là kỹ năng thực tế rất ấn tượng khi phỏng vấn.',
        ],
        coreMechanics: [
          { term: 'Accessibility Snapshot vs Vision Mode', detail: '95% web chuẩn nên dùng Accessibility Snapshot (nhẹ, chính xác theo role/name); chỉ bật `--caps=vision` (click tọa độ X/Y trên ảnh) cho `<canvas>`, bản đồ WebGL hoặc game.' },
          { term: 'Cấm lưu cứng Ephemeral ref (e12, f1e3)', detail: 'Mã `ref` chỉ sống trong một phiên snapshot ngắn ngủi; file test lưu lâu dài phải dùng Semantic Locators.' },
          { term: '3 tầng Guardrails kiểm soát AI sinh test', detail: '1. Cung cấp ngữ cảnh nghiệp vụ & quy chuẩn qua `AGENTS.md` / `SKILL.md` -> 2. Bắt buộc chạy thật `npx playwright test` xanh -> 3. Chốt chặn tĩnh bằng TypeScript & ESLint rules.' },
        ],
        codeWalkthrough: {
          caption: 'Chuyển đổi chuẩn từ thông tin Snapshot của AI sang mã nguồn Playwright bền vững:',
          code: `// Trong Snapshot tạm thời AI nhìn thấy:
// - row "Pro $29 Select" [ref=e40]:
//   - button "Select" [ref=e44]

// ❌ SAI: Không bao giờ lưu mã tạm ref=e44 hay tọa độ chuột mouse.click(420, 315) vào file test!
// ✅ ĐÚNG: Chuyển hóa thành Semantic Locator bền vững theo quy tắc trong SKILL.md:
await page.getByRole('row').filter({ hasText: 'Pro' }).getByRole('button', { name: 'Select' }).click();`,
        },
        antiPatterns: [
          {
            bad: 'Dùng `page.mouse.click(x, y)` theo tọa độ màn hình do Vision AI trả về cho các nút bấm HTML thông thường.',
            good: 'Chỉ dùng tọa độ cho thẻ `<canvas>` không có DOM con; với HTML chuẩn luôn dùng `getByRole` / `getByLabel`.',
            reason: 'Tọa độ `(x, y)` vỡ ngay lập tức khi đổi độ phân giải màn hình hoặc có thêm 1 dòng thông báo đẩy trang dịch xuống 20px.',
          },
          {
            bad: 'Giao phó hoàn toàn cho AI tự nghĩ cả dữ liệu nghiệp vụ lẫn assertion mà không có tài liệu Domain Knowledge Base.',
            good: 'Cung cấp tài liệu đặc tả (`spec.md` / Business Rules) làm Source of Truth cho AI đối chiếu.',
            reason: 'Không có đặc tả gốc, AI rất dễ nhìn hành vi đang bị bug trên giao diện hiện tại rồi viết luôn `expect` xác nhận bug đó là... tính năng đúng!',
          },
        ],
        interviewQA: [
          {
            q: 'Rủi ro lớn nhất khi cho phép AI tự động nhìn giao diện hiện tại để sinh hàng loạt bài test E2E là gì, và bạn kiểm soát ra sao?',
            a: 'Có 2 rủi ro lớn nhất: (1) Về mặt nghiệp vụ, nếu giao diện hiện tại đang có sẵn bug, AI sẽ coi hành vi sai đó là chuẩn và viết `expect` hợp thức hóa luôn con bug; (2) Về mặt kỹ thuật, AI không được định hướng dễ sinh locator giòn hoặc thiếu tái sử dụng POM. Em kiểm soát bằng quy trình Spec-Driven: lấy tài liệu yêu cầu (`spec.md`) làm nguồn chân lý cho expected result, ép AI tuân thủ `SKILL.md`/ESLint rules của dự án, và bắt buộc con người review các câu lệnh assertion nghiệp vụ.',
          },
        ],
      },
      myReport: null,
    },

    {
      id: 'C36',
      stageId: 'stage-7',
      level: 'middle',
      title: 'Điểm nhấn phiên bản mới (Playwright 1.63 -> 1.65)',
      status: 'not_started',
      keywords: ['inert Auto-wait (1.65)', 'Node 22+', '--pass-with-no-tests', 'locator.within() (1.64)', '--shuffle (1.64)'],
      oneLiner: 'Nắm gọn 5 cải tiến thực chiến đáng giá nhất của các bản Playwright mới để ghi điểm tinh thần chủ động cập nhật công nghệ.',
      deepTheory: {
        analogy:
          'Khi phỏng vấn, nếu hai ứng viên cùng trả lời tốt kiến thức cơ bản nhưng bạn điểm thêm được một câu tự nhiên: *"À ở bản Playwright 1.64–1.65 gần đây đã hỗ trợ sẵn `--shuffle` tìm test phụ thuộc thứ tự và tự chờ thuộc tính `inert` trong Auto-wait rồi ạ"*, người phỏng vấn sẽ lập tức đánh giá bạn là người thực sự đam mê và theo sát nghề!',
        whyItMatters: [
          'Tránh được các breaking changes thực tế khi nâng cấp dự án (như yêu cầu Node.js 22+ hay lỗi khởi tạo field POM trong TypeScript).',
          'Tận dụng tính năng có sẵn của framework thay vì phải tự viết hàm vòng vèo.',
        ],
        coreMechanics: [
          { term: 'Playwright 1.65 — Auto-wait thuộc tính inert & Node 22+', detail: 'Các hành động `click`/`fill`/`check` tự động chờ phần tử thoát khỏi trạng thái `inert` (thường dùng khóa nền trang khi mở modal); nâng yêu cầu tối thiểu lên Node.js 22+.' },
          { term: 'Playwright 1.65 — --pass-with-no-tests & failures reporter', detail: 'Giúp các shard rỗng khi lọc `--grep @smoke` không bị báo lỗi đỏ oan trên CI.' },
          { term: 'Playwright 1.64 — --shuffle & locator.within()', detail: 'Chạy xáo trộn thứ tự kèm mã seed tái hiện, scoping vị trí phần tử con theo từng cha với `.within()`, và xử lý chuẩn visibility trong `<iframe>` ẩn.' },
          { term: 'Playwright 1.63 — locator.visible() & frameLocator() rộng', detail: 'Lọc nhanh phần tử đang hiển thị bằng `.visible()`, tìm xuyên mọi iframe con, và xem biểu đồ thác nước thời gian (duration waterfall) trên HTML Report.' },
        ],
        codeWalkthrough: {
          caption: 'Ứng dụng các cờ và API hiện đại của Playwright 1.63 – 1.65:',
          code: `// 1. Lọc gọn phần tử đang hiển thị bằng .visible() (1.63+):
const visibleButtons = page.getByRole('button').visible();

// 2. Chạy sharding với bộ lọc tag mà không sợ shard không có bài khớp bị báo lỗi exit code 1 (1.65+):
// npx playwright test --grep @smoke --shard=4/4 --pass-with-no-tests

// 3. Kiểm tra tính độc lập thứ tự bài test (1.64+):
// npx playwright test --shuffle`,
        },
        antiPatterns: [
          {
            bad: 'Khai báo `readonly submitBtn = this.page.getByRole(...)` trực tiếp ở thân class POM khi `this.page` mới chỉ được gán bên trong thân `constructor(page: Page)`.',
            good: 'Gán toàn bộ locators bên trong `constructor` (hoặc dùng parameter property `constructor(readonly page: Page)` đứng trước).',
            reason: 'Với chuẩn `useDefineForClassFields` trên TypeScript / Playwright 1.65, các class fields chạy TRƯỚC thân hàm `constructor` khiến `this.page` bị `undefined`!',
          },
          {
            bad: 'Nâng cấp Playwright trên máy dev chạy Node 24 nhưng quên nâng Node image trên CI vẫn đang kẹt ở Node 18/20 cũ.',
            good: 'Đồng bộ phiên bản Node LTS (22/24+) thống nhất giữa máy phát triển và container CI.',
            reason: 'Playwright 1.65+ chính thức ngừng hỗ trợ Node 20 trở xuống.',
          },
        ],
        interviewQA: [
          {
            q: 'Gần đây trong các bản cập nhật mới của Playwright có cải tiến nào bạn tâm đắc và áp dụng được ngay vào dự án không?',
            a: 'Em ấn tượng nhất với 3 điểm thực tiễn: (1) Cờ `--shuffle` kèm mã seed từ bản 1.64 giúp phát hiện tự động các bài test bị phụ thuộc thứ tự dữ liệu ngầm trên Nightly CI; (2) Cơ chế Auto-waiting ở bản 1.65 bổ sung kiểm tra thuộc tính HTML `inert` giúp xử lý các hộp thoại/drawer hiện đại ổn định hơn nữa; và (3) Cờ `--pass-with-no-tests` giúp chia Sharding khi lọc `--grep` nhóm nhỏ không bị fail oan ở những shard rỗng.',
          },
        ],
      },
      myReport: null,
    },

    {
      id: 'C37',
      stageId: 'stage-7',
      level: 'junior',
      title: 'So sánh Kiến trúc Playwright vs Selenium vs Cypress',
      status: 'not_started',
      keywords: ['Out-of-process WebSocket', 'WebDriver HTTP', 'In-browser Loop', 'Trade-offs', 'Tool Selection'],
      oneLiner: 'Trả lời câu hỏi kinh điển "Vì sao chọn Playwright?" một cách sâu sắc, công tâm theo đúng kiến trúc kỹ thuật chứ không chê bai cảm tính.',
      deepTheory: {
        analogy:
          'Hãy so sánh cách 3 công cụ điều khiển chiếc xe trình duyệt: **Selenium truyền thống** giống như liên lạc qua bộ đàm ngắt quãng (mỗi câu lệnh phải gửi 1 gói HTTP qua tài xế trung gian WebDriver); **Cypress** giống như ngồi chui hẳn vào bên trong ghế phụ của chính chiếc xe đó (nhìn rất rõ bên trong xe nhưng không thể cùng lúc nhảy sang lái chiếc xe thứ 2 hay mở sang miền khác dễ dàng); còn **Playwright** nối thẳng cáp quang hai chiều tốc độ cao (**WebSocket / CDP**) từ trạm điều hành bên ngoài tới nhiều chiếc xe cùng lúc!',
        whyItMatters: [
          'Hầu như mọi công ty tuyển QA Automation đều đang dùng mới Playwright hoặc chuyển đổi từ Selenium/Cypress sang nên chắc chắn hỏi câu này.',
          'Một câu trả lời trưởng thành luôn nêu được cả điểm mạnh của Playwright LẪN trường hợp nào Selenium vẫn phù hợp.',
        ],
        coreMechanics: [
          { term: 'Playwright (Out-of-process qua WebSocket / CDP)', detail: 'Kết nối liên tục hai chiều, tạo `BrowserContext` cô lập trong vài ms, hỗ trợ tự nhiên Multi-tab, Multi-user, Iframe, Network Mocking, Auto-waiting và chạy đủ Chromium, Firefox, WebKit.' },
          { term: 'Selenium (W3C WebDriver HTTP Protocol)', detail: 'Thế mạnh lớn nhất là hệ sinh thái lâu đời, hỗ trợ rất nhiều ngôn ngữ (Java, C#, Python, Ruby, JS) và tương thích sâu với Appium cho Mobile App native.' },
          { term: 'Cypress (In-browser Execution Loop)', detail: 'Trải nghiệm dev UI ban đầu rất thân thiện cho Frontend, nhưng kiến trúc chạy bên trong browser khiến việc điều khiển nhiều tab (`target="_blank"`), nhiều cửa sổ hoặc nhiều user đồng thời bị hạn chế lớn.' },
        ],
        codeWalkthrough: {
          caption: 'Sự gọn nhẹ khác biệt khi chuyển từ tư duy Wait thủ công cũ sang Idiomatic Playwright:',
          code: `// Tư duy WebDriver cũ (dài dòng & dễ dính Stale Element):
// WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(10));
// WebElement btn = wait.until(ExpectedConditions.elementToBeClickable(By.xpath("//button[text()='Confirm Order']")));
// btn.click();

// Tư duy Playwright hiện đại (Ngữ nghĩa + Tự động Auto-wait + Tự động Re-query DOM):
await page.getByRole('button', { name: 'Confirm Order' }).click();
await expect(page.getByRole('status')).toHaveText('Order confirmed!');`,
        },
        antiPatterns: [
          {
            bad: 'Trả lời phỏng vấn kiểu cực đoan: "Selenium lỗi thời chết rồi, Playwright cái gì cũng hoàn hảo 100%".',
            good: 'Phân tích khách quan kiến trúc và ngữ cảnh đội ngũ (ngôn ngữ lập trình sẵn có của team, nhu cầu mobile native vs web hiện đại).',
            reason: 'Người phỏng vấn rất có thể chính là người xây dựng hệ thống Selenium Java hiện tại của công ty — phân tích công tâm thể hiện tư duy kỹ sư chuyên nghiệp!',
          },
          {
            bad: 'Chuyển từ Selenium sang Playwright nhưng vẫn bê nguyên thói quen viết XPath dài và hàm `sleep()` sang.',
            good: 'Viết lại theo tư duy hướng hành vi người dùng (`getByRole`, `BrowserContext`, Web-first `expect`).',
            reason: 'Dịch 1:1 từng dòng code cũ sang sẽ đánh mất toàn bộ sức mạnh chống flaky của Playwright.',
          },
        ],
        interviewQA: [
          {
            q: 'Hãy so sánh kiến trúc của Playwright với Selenium và Cypress. Trong trường hợp nào bạn vẫn khuyên dự án chọn Selenium?',
            a: 'Về kiến trúc, Selenium truyền thống giao tiếp qua từng HTTP request tới Browser Driver trung gian; Cypress chạy trực tiếp bên trong vòng lặp của trình duyệt nên bị giới hạn khi cần multi-tab hoặc multi-user đồng thời; còn Playwright chạy out-of-process nhưng giữ kết nối hai chiều liên tục qua WebSocket/CDP, nhờ đó hỗ trợ native Auto-waiting, cô lập `BrowserContext` siêu nhanh, chặn mạng trực tiếp và multi-tab/multi-origin rất mượt. Tuy nhiên, nếu công ty có đội ngũ 100% thuần Java/C# lâu năm kết hợp kiểm thử Mobile Native App sâu qua hệ sinh thái Appium chung một ngôn ngữ, Selenium vẫn là lựa chọn thực tế hợp lý.',
          },
        ],
      },
      myReport: null,
    },

    {
      id: 'C38',
      stageId: 'stage-7',
      level: 'senior',
      title: 'Tình huống Senior #1: Test Suite chậm & Hiệu quả bắt bug thấp',
      status: 'not_started',
      keywords: ['C-P-I-A-R Framework', 'Suite Optimization', 'Assertion Audit', 'Test Pyramid'],
      oneLiner: 'Áp dụng khung trả lời 5 bước C-P-I-A-R để giải bài toán kinh điển: "700 bài test chạy mất 1 tiếng nhưng release vẫn lọt bug lớn".',
      deepTheory: {
        analogy:
          'Bộ 700 bài E2E chậm mà vẫn lọt bug giống như đội bảo vệ 700 người chỉ đứng tập trung kiểm tra đi kiểm tra lại đúng 1 cái cổng phụ rườm rà, trong khi cửa kho tiền chính thì chỉ liếc mắt xem cửa có sơn màu xanh không chứ không thử giật ổ khóa! Bạn cần **hạ bớt các bài kiểm tra logic xuống tầng API nhanh gọn**, **chia luồng song song**, và **siết chặt các câu lệnh `expect` ở luồng rủi ro cao**.',
        whyItMatters: [
          'Khung 5 bước **Context -> Problem -> Investigation -> Action -> Result (C-P-I-A-R)** giúp mọi câu trả lời tình huống của bạn có đầu có đuôi sắc bén như một bản báo cáo kỹ thuật.',
          'Chứng minh bạn biết nhìn vào **giá trị kinh doanh của bộ test (bắt được bug thật & phản hồi nhanh)** chứ không chạy đua số lượng test ảo.',
        ],
        coreMechanics: [
          { term: '1. Context & 2. Problem', detail: 'Nêu bối cảnh (700 E2E UI tests chạy 60 phút gây nghẽn PR, nhưng vẫn lọt lỗi sai giá/sai quyền lên Prod).' },
          { term: '3. Investigation (Chẩn đoán bằng số liệu)', detail: 'Đo thời gian từng bước (thấy 65% thời gian đốt vào lặp lại UI Login & tạo dữ liệu) và rà soát code (thấy nhiều bài test biến tướng chỉ check trang mở ra `toBeVisible` chứ không assert dữ liệu DB/API).' },
          { term: '4. Action (Phẫu thuật 3 mũi nhọn)', detail: '(a) Hạ các tổ hợp validation form xuống tầng API Test nhanh gấp 20 lần; (b) Áp dụng `storageState` + API Seeding + Sharding 4 luồng kéo CI xuống 8 phút; (c) Bổ sung Risk-based scenarios & siết chặt business assertions.' },
          { term: '5. Result (Đo lường kết quả)', detail: 'Thời gian CI giảm 60p -> 8p, tỷ lệ bắt lỗi hồi quy trước release tăng rõ rệt, áp dụng checklist review bắt buộc có business assertion.' },
        ],
        codeWalkthrough: {
          caption: 'Nâng cấp từ một bài test "chỉ kiểm tra bề nổi" lên bài test bắt lỗi nghiệp vụ thực chất:',
          code: `// ❌ BÀI TEST BỀ NỔI (Chạy tốn thời gian nhưng vẫn lọt bug tính sai tiền/không lưu DB!):
// await checkoutPage.clickPay();
// await expect(page.getByText('Thank you')).toBeVisible();

// ✅ BÀI TEST BẮT BUG THỰC CHẤT (Kiểm chứng cả giao diện, gói tin API lẫn dữ liệu lưu trữ):
const orderResPromise = page.waitForResponse('**/api/orders');
await checkoutPage.clickPay();
const orderRes = await orderResPromise;
expect(orderRes.status()).toBe(201);
const order = await orderRes.json();
expect(order.finalAmount).toBe(2900); // Chặn đứng bug áp sai mã giảm giá!
await expect(page.getByTestId('order-code')).toHaveText(order.code);`,
        },
        antiPatterns: [
          {
            bad: 'Đo KPI của nhóm Automation chỉ bằng chỉ số "Tháng này viết thêm được bao nhiêu bài E2E mới".',
            good: 'Đo bằng: Độ phủ luồng rủi ro P0/P1, Tỷ lệ Flaky (<1%), Thời gian phản hồi CI (<10 phút) và Số bug chặn được trước khi lên Prod.',
            reason: 'Chạy theo số lượng dẫn tới việc nhân bản hàng trăm bài UI E2E trùng lặp rất nặng nề mà hời hợt.',
          },
          {
            bad: 'Kiểm tra 20 trường hợp nhập sai định dạng Email bằng 20 bài mở trình duyệt E2E đầy đủ.',
            good: 'Kiểm tra 1–2 bài tiêu biểu trên UI/Component, còn 20 tổ hợp biên kiểm tra trực tiếp bằng API/Unit test chạy xong trong 0.2 giây.',
            reason: 'Tuân thủ Kim tự tháp Kiểm thử (Test Pyramid) giúp tối ưu tốc độ và chi phí bảo trì.',
          },
        ],
        interviewQA: [
          {
            q: 'Nếu bạn tiếp nhận một dự án có 700 bài E2E chạy mất 60 phút trên CI nhưng mỗi đợt release vẫn lọt bug nghiêm trọng, bạn sẽ cải tổ như thế nào?',
            a: 'Em tiếp cận theo 3 bước: Đầu tiên là **Đo lường & Phân tích** — kiểm tra xem thời gian bị đốt ở đâu và tại sao bug lọt (do thiếu độ phủ luồng rủi ro cao hay do assertion quá lỏng chỉ check UI bề mặt). Tiếp theo về **Tốc độ**, em chuyển các bài kiểm tra tổ hợp dữ liệu nặng nề xuống tầng API Test, áp dụng `storageState` + API Seeding và chia Sharding để kéo thời gian chạy từ 60 phút xuống dưới 10 phút. Cuối cùng về **Chất lượng bắt bug**, em đối chiếu ma trận rủi ro nghiệp vụ (P0/P1) để lấp các lỗ hổng kịch bản và bắt buộc kiểm chứng sâu cả trạng thái dữ liệu lẫn payload API thay vì chỉ kiểm tra hiển thị chữ.',
          },
        ],
      },
      myReport: null,
    },

    {
      id: 'C39',
      stageId: 'stage-7',
      level: 'senior',
      title: 'Tình huống Senior #2: Flaky trên CI & Lỗi môi trường 503',
      status: 'not_started',
      keywords: ['CI vs Local Discrepancy', 'CPU Throttling', 'Trace ID Correlation', '503 Service Unavailable'],
      oneLiner: 'Phương pháp bóc tách lạnh lùng chính xác khi Dev bảo "Do script test của QA sai!" còn QA bảo "Do môi trường server bị lỗi!".',
      deepTheory: {
        analogy:
          'Khi bài test ở laptop cá nhân chạy nhanh như gió luôn pass, nhưng đưa lên container Docker trên CI lại gãy hoặc ăn lỗi `503`: laptop của bạn giống như mặt đường khô ráo nắng đẹp (CPU 12 nhân khỏe, ping `localhost` 0.1ms), còn máy ảo CI là đường mưa trơn tải nặng (2 nhân CPU chia cho 4 trình duyệt, gọi qua mạng tới Staging đang thiếu RAM). Muốn khỏi tranh cãi cảm tính, bạn phải **gắn mã định danh `x-trace-id` xuyên từ bài test sang log của Backend** để chỉ thẳng bằng chứng!',
        whyItMatters: [
          'Chấm dứt hoàn toàn cảnh đổ lỗi qua lại giữa QA và Backend/DevOps bằng bằng chứng kỹ thuật không thể chối cãi.',
          'Thể hiện bản lĩnh xử lý sự cố sản phẩm thật ở cấp độ Senior.',
        ],
        coreMechanics: [
          { term: 'Chênh lệch phần cứng & Viewport (Local vs CI)', detail: 'Container CI có CPU yếu hơn làm JS Hydration chậm hơn local; headless Linux mặc định màn hình `1280x720` nhỏ hơn màn hình laptop lớn có thể làm menu thu gọn.' },
          { term: 'Correlation Header (x-test-trace-id)', detail: 'Gắn tự động header chứa tên bài test / UUID vào mỗi request API từ Playwright để Backend tra Kibana/Datadog ra ngay stacktrace của lỗi `500`/`503`.' },
          { term: 'Phân loại 3 rổ lỗi trên báo cáo CI', detail: 'Tách bạch rõ: `Product Defect` (bug thật), `Environment / Infra Issue` (`502/503/504` server quá tải), và `Test Script Issue` (locator đổi/race condition).' },
        ],
        codeWalkthrough: {
          caption: 'Đính kèm mã truy vết vào request và ghi nhận rõ ràng khi phát hiện lỗi hạ tầng 503:',
          code: `test('Truy vết xuyên suốt Frontend -> Backend bằng x-test-run-id', async ({ page }, testInfo) => {
  const traceId = \`pw-\${testInfo.testId}-\${Date.now()}\`;

  // Gắn mã truy vết vào mọi request gửi về domain nội bộ để đối chiếu log Backend tức thì
  await page.route('**/api/**', async (route) => {
    const headers = { ...route.request().headers(), 'x-trace-id': traceId };
    await route.continue({ headers });
  });

  await page.goto('/');
  // Nếu gặp 503 trên Staging, đính kèm ngay traceId vào báo cáo lỗi để gửi thẳng cho DevOps/Backend!
  testInfo.annotations.push({ type: 'traceId', description: traceId });
});`,
        },
        antiPatterns: [
          {
            bad: 'Viết vòng lặp tự bỏ qua hoặc cho pass luôn khi gặp mã `500` / `503` vì nghĩ "chắc server Staging đang lag tí thôi".',
            good: 'Giữ test báo đỏ trung thực, tự động log kèm `x-trace-id` + response body để đội Backend điều tra lỗi rò rỉ bộ nhớ hoặc nghẽn DB.',
            reason: 'Rất nhiều sự cố sập Production bắt nguồn từ những lỗi `503` thoáng qua trên Staging đã bị bộ test lờ đi!',
          },
          {
            bad: 'Chỉ chạy thử ở máy cá nhân không giới hạn CPU rồi kết luận "Máy em chạy xanh mà, CI bị sao ấy!".',
            good: 'Mở `trace.zip` từ chính lần chạy CI đó và mô phỏng `CI=true` (hoặc giảm CPU trong Chrome DevTools) để tái hiện đúng tốc độ thực tế.',
            reason: 'Bằng chứng trên `trace.zip` của CI là hiện trường thật không thể chối cãi.',
          },
        ],
        interviewQA: [
          {
            q: 'Một bài test trên máy bạn chạy 20 lần đều xanh, nhưng lên CI lại thường xuyên bị timeout hoặc thỉnh thoảng gặp lỗi API 503. Bạn điều tra và giải quyết với team như thế nào?',
            a: 'Trước hết em mở `trace.zip` tải từ CI để tách rõ 2 trường hợp: Nếu là lỗi timeout trên UI, em kiểm tra kích thước viewport headless, thời điểm JS hydration chậm do CPU của Docker runner yếu hơn laptop, và thay mọi giả định thời gian bằng Web-first assertions. Nếu tab Network trong Trace ghi nhận Backend trả `503 Service Unavailable`, em gắn header `x-trace-id` kèm timestamp gửi sang đội Backend/DevOps đối chiếu log server để tìm điểm nghẽn kết nối DB hoặc thiếu tài nguyên Staging, tuyệt đối không nuốt lỗi 503 trong test.',
          },
        ],
      },
      myReport: null,
    },

    {
      id: 'C40',
      stageId: 'stage-7',
      level: 'senior',
      title: 'Tình huống Senior #3: Quản trị AI Tests & Release Sign-off',
      status: 'not_started',
      keywords: ['Flaky Quarantine', 'Quality Gates', 'Release Readiness', 'Go / No-Go Criteria'],
      oneLiner: 'Cách thuần hóa 100 bài test mới sinh hàng loạt và lập bảng tiêu chí Go/No-Go đanh thép trước giờ bấm nút Release.',
      deepTheory: {
        analogy:
          'Khi cả đội hào hứng dùng AI sinh ra 100 bài test mới nhưng có tới 30% chập chờn, nếu trộn thẳng cả 100 bài vào cổng chính PR thì cả công ty sẽ kẹt cứng không merge được code! Bạn phải lập **"Phòng cách ly theo dõi (Quarantine Suite)"**: bài mới sinh phải chạy thử thách vượt qua 20 vòng liên tiếp không đỏ (Burn-in check) mới được cấp thẻ lên đứng gác ở cổng chính PR!',
        whyItMatters: [
          'Giúp giữ uy tín tuyệt đối cho cổng CI chính: một khi cổng PR báo đỏ, Developer tin tưởng 99% là code vừa sửa có lỗi thật.',
          'Khả năng đưa ra quyết định **Go / No-Go Release Sign-off** dựa trên dữ liệu rủi ro là phẩm chất cốt lõi của QA Lead / Senior SDET.',
        ],
        coreMechanics: [
          { term: 'Cơ chế Burn-in & Quarantine (@quarantine)', detail: 'Test mới hoặc test bị phát hiện flaky được gắn tag `@quarantine` tách ra job riêng không chặn PR, kèm SLA bắt buộc sửa hoặc xóa trong vòng 48–72 giờ.' },
          { term: 'Kiểm định bài test mới bằng --repeat-each=10', detail: 'Trước khi cho phép merge một bài test mới (đặc biệt test do AI hỗ trợ viết) vào nhánh chính, bắt buộc chạy lặp 10–20 lần song song không trượt phát nào.' },
          { term: 'Bộ 4 tiêu chí Go / No-Go trước Release', detail: '1. 100% luồng P0/Critical (`@smoke`) PASS -> 2. 0 bug Severity Critical/Blocker còn mở -> 3. Các bài fail mức P2/P3 đều đã có phân tích nguyên nhân & workaround được PM chấp thuận -> 4. Sẵn sàng phương án Rollback/Feature Flag.' },
        ],
        codeWalkthrough: {
          caption: 'Lệnh kiểm tra độ bền (Burn-in) cho bài test mới và tách luồng Quarantine khỏi cổng chặn PR:',
          code: `# 1. Thử lửa bài test mới (hoặc do AI vừa sinh) 15 vòng liên tiếp trên nhiều workers trước khi duyệt PR:
npx playwright test practice/01-fundamentals/c01-exercise.spec.ts --repeat-each=15 --workers=4

# 2. Trên cổng PR chính: Chạy toàn bộ @smoke NHƯNG loại trừ các bài đang nằm trong diện cách ly @quarantine:
npx playwright test --grep @smoke --grep-invert @quarantine`,
        },
        antiPatterns: [
          {
            bad: 'Gắn nhãn `@quarantine` cất bài test lỗi vào kho cách ly rồi bỏ quên luôn 6 tháng không ai sửa.',
            good: 'Mỗi bài đưa vào `@quarantine` bắt buộc gắn mã ticket và review dọn sạch hàng tuần.',
            reason: 'Kho cách ly không có hạn chót sửa sẽ biến thành bãi rác làm thủng dần lưới bảo vệ hồi quy.',
          },
          {
            bad: 'Báo cáo chất lượng bản Release cho PM chỉ bằng 1 con số khô khốc "94% Automation Pass".',
            good: 'Báo cáo theo rủi ro nghiệp vụ: "Luồng Thanh toán & Đăng nhập (P0) đạt 100% an toàn; 6% chưa pass nằm ở tính năng xuất Excel phụ (P3) đã có mã bug theo dõi -> Đề xuất GO".',
            reason: '94% pass nhưng 6% đỏ lại nằm đúng nút Thanh toán thì vẫn là thảm họa NO-GO!',
          },
        ],
        interviewQA: [
          {
            q: 'Giả sử team vừa dùng AI sinh nhanh 100 bài test nhưng tỷ lệ flaky lên tới 30% làm nghẽn pipeline. Bạn xử lý tình huống này thế nào và dựa vào đâu để ký duyệt Release Go/No-Go?',
            a: 'Để giải cứu pipeline ngay lập tức, em tách các bài chưa ổn định sang tag `@quarantine` chạy ở job không chặn PR, đồng thời áp dụng cổng **Burn-in (`--repeat-each=15`)** kèm ESLint/Code Review bắt buộc cho mọi bài test AI sinh mới trước khi được thăng hạng vào cổng chính. Khi đánh giá **Release Go/No-Go**, em không chỉ nhìn phần trăm pass tổng mà dựa trên Risk-based Quality Gate: 100% luồng P0/P1 sống còn phải pass, không còn bug Critical/Major chưa có phương án xử lý, và mọi rủi ro tồn đọng đều minh bạch kèm kế hoạch rollback.',
          },
        ],
      },
      myReport: null,
    },

    {
      id: 'C41',
      stageId: 'stage-7',
      level: 'middle',
      title: 'Thi thử Tổng hợp Vòng Kỹ Thuật (Live Coding 20 phút)',
      status: 'not_started',
      keywords: ['Live Coding Strategy', 'API Seed + POM + Fixture', 'Clean Code Under Pressure', 'Communication'],
      oneLiner: 'Chiến thuật làm bài thi Live Coding 20 phút trước mặt người phỏng vấn: vừa gõ vừa giải thích tư duy khiến hội đồng gật gù đánh giá cao.',
      deepTheory: {
        analogy:
          'Vòng thi **Live Coding** không chỉ chấm xem code của bạn có chạy ra chữ PASS màu xanh ở phút thứ 20 hay không, mà giống như thi sát hạch lái xe có giám khảo ngồi ghế phụ: giám khảo quan sát cách bạn chỉnh gương, thắt dây an toàn, bật xi-nhan (**nói thành tiếng tư duy chọn Locator, tách cấu trúc AAA, tránh hard sleep**) ngay từ phút đầu tiên!',
        whyItMatters: [
          'Nhiều bạn code rất giỏi lúc ngồi một mình nhưng vào phòng thi Live Coding bị run, im lặng cặm cụi gõ hoặc lỡ tay dùng `waitForTimeout` mất điểm đáng tiếc.',
          'Nắm sẵn khung 4 bước làm bài 20 phút giúp bạn bình tĩnh làm chủ hoàn toàn cuộc thi.',
        ],
        coreMechanics: [
          { term: 'Phút 1–3: Làm rõ yêu cầu & Khảo sát DOM', detail: 'Hỏi rõ phạm vi Happy Path / Negative Case cần viết, mở DevTools / Pick Locator xem trang có semantic roles, label hay iframe nào không.' },
          { term: 'Phút 4–12: Viết thẳng 1 bài chạy xanh trước (Working Spec First)', detail: 'Viết rõ 3 khối `Arrange -> Act -> Assert` với `getByRole`/`getByLabel` và Web-first `expect`, vừa viết vừa nói ngắn gọn lý do chọn.' },
          { term: 'Phút 13–17: Refactor gọn lên POM / Custom Fixture', detail: 'Khi kịch bản đã chạy xanh, tách locators & hàm thao tác sang class Page Object ngay trước mắt giám khảo để khoe tư duy kiến trúc sạch.' },
          { term: 'Phút 18–20: Nêu hướng mở rộng nếu có thêm thời gian', detail: 'Chủ động nói thêm: "Nếu đưa vào dự án thật, em sẽ chuyển bước tạo dữ liệu đầu này sang API Seeding và gắn tag `@smoke` chạy trên CI".' },
        ],
        codeWalkthrough: {
          caption: 'Đề bài mẫu tổng hợp 20 phút trên môi trường Practice Lab để bạn tự bấm giờ luyện tập:',
          code: `// ĐỀ THI THỬ LIVE CODING (20 PHÚT TRÊN SANDBOX):
// 1. Tạo sẵn 1 công việc mới qua REST API POST /api/tasks (tên có gắn hậu tố duy nhất)
// 2. Mở giao diện qua Page Object, đánh dấu hoàn thành công việc đó và chọn gói Pro trong bảng
// 3. Điền thẻ '4242' bấm Pay trong iframe thanh toán và xác nhận cả 3 trạng thái đều chuẩn xác
// 4. Dọn sạch công việc vừa tạo qua API DELETE cuối bài (hoặc trong teardown của Fixture)

// Nhắn "Bắt đầu thi thử C41" trên khung chat bất cứ lúc nào để AI bấm giờ & chấm bài trực tiếp cho bạn!`,
        },
        antiPatterns: [
          {
            bad: 'Im lặng tuyệt đối suốt 15 phút đầu và hì hục dựng 5 file thư mục kiến trúc đồ sộ khiến hết giờ chưa chạy được dòng test nào.',
            good: 'Giao tiếp suy nghĩ thành tiếng (Think aloud), làm cho 1 kịch bản cốt lõi chạy PASS xanh gọn gàng trước rồi mới tách POM.',
            reason: 'Một bài test sạch chạy xanh hoàn chỉnh luôn ăn đứt một bộ khung dở dang chưa chạy được khi hết giờ.',
          },
          {
            bad: 'Khi test báo đỏ trong lúc Live Coding thì cuống cuồng đoán mò sửa bừa hoặc nhét `waitForTimeout(5000)` vào.',
            good: 'Bình tĩnh đọc to dòng `Call log` của Playwright (ví dụ: "À Strict Mode báo khớp 2 nút Select, em sẽ dùng `filter` theo dòng để thu hẹp lại ạ").',
            reason: 'Cách bạn bình tĩnh đọc lỗi và sửa lỗi trước mặt giám khảo thậm chí còn ghi điểm cao hơn cả việc viết một mạch không gặp lỗi!',
          },
        ],
        interviewQA: [
          {
            q: 'Trong vòng phỏng vấn Live Coding viết test tự động trực tiếp, người phỏng vấn thường đánh giá cao những yếu tố nào nhất ở ứng viên?',
            a: 'Hội đồng đánh giá cao nhất 4 yếu tố: (1) Khả năng trao đổi làm rõ yêu cầu và giải thích tư duy thành tiếng trong lúc làm; (2) Thói quen chọn Semantic Locators (`getByRole`, `getByLabel`) và Web-first Assertions tự nhiên không dùng hard sleep; (3) Biết đọc Call log/Trace bình tĩnh khi gặp lỗi; và (4) Tư duy giữ code sạch (`One test = One behavior`, tách POM hợp lý, dữ liệu độc lập).',
          },
        ],
      },
      myReport: null,
    },

    {
      id: 'C42',
      stageId: 'stage-7',
      level: 'senior',
      title: 'Thi thử Phỏng vấn Tổng duyệt (Mock Interview Full Loop)',
      status: 'not_started',
      keywords: ['Mock Interview', 'Junior-to-Senior Rubric', 'STAR / C-P-I-A-R', 'Readiness Checklist'],
      oneLiner: 'Trạm kiểm tra cuối cùng: tổng duyệt toàn diện từ nền tảng cốt lõi tới xử lý tình huống thực chiến để bước vào phòng phỏng vấn với 200% tự tin.',
      deepTheory: {
        analogy:
          'Trước ngày thi đấu chính thức, vận động viên luôn có một trận đấu tập khớp đúng thời gian và áp lực thật (**Full-Loop Mock Interview**). Bài tổng duyệt này hệ thống hóa lại **Bản đồ 5 trụ cột câu hỏi** và **Danh sách tự kiểm 10 điểm** để bạn biết chắc chắn mình đã không còn điểm mù nào!',
        whyItMatters: [
          'Kết nối rời rạc 41 định nghĩa trước đó thành một bức tranh kiến trúc liền mạch trong đầu bạn.',
          'Luyện nhịp trả lời gãy gọn trong 60–90 giây mỗi câu: đi thẳng vào định nghĩa cốt lõi -> nêu cơ chế -> kèm 1 ví dụ thực tế của riêng bạn.',
        ],
        coreMechanics: [
          { term: 'Công thức trả lời phỏng vấn 60 giây ("3Đ")', detail: '1. **Định nghĩa trúng đích** (1 câu) -> 2. **Đào sâu cơ chế / So sánh Đúng-Sai** (2 câu có English keywords) -> 3. **Đưa ví dụ thực tế đã làm** (1 câu).' },
          { term: 'Trụ cột Junior (Bắt buộc thuộc làu)', detail: '`BrowserContext` isolation, `Auto-waiting`, `Locator Ladder` + `Strict Mode`, `Web-first Assertions`, `iframe`/`events`, `POM` + `Fixture` + `storageState`, `HTTP 400/401/403/404/500`, `Flaky Triage`, `Git & PR Smoke`.' },
          { term: 'Trụ cột Middle / Senior (Tạo đột phá lương & offer)', detail: '3-layer Fixtures + API Seed + LIFO Teardown, `page.route` boundaries, `Workers` vs `Sharding`, `--shuffle`, Docker pinning & `if: always()`, AI Guardrails (`SKILL.md`/ESLint), và khung tình huống `C-P-I-A-R`.' },
        ],
        codeWalkthrough: {
          caption: 'Checklist 10 điểm tự rà soát lần cuối trước giờ bước vào buổi phỏng vấn:',
          code: `/* CHECKLIST SẴN SÀNG PHỎNG VẤN QA AUTOMATION (PLAYWRIGHT):
 * [1] Giải thích trôi chảy Browser vs BrowserContext vs Page & Multi-user test
 * [2] Nêu đủ các bước Actionability của Auto-waiting & vì sao cấm waitForTimeout
 * [3] Phân biệt tức thì toBeVisible() (auto-retry) vs isVisible() (immediate boolean)
 * [4] Viết mượt getByRole + filter({ hasText }) vượt qua Strict Mode mà không dùng XPath
 * [5] Nhớ quy tắc khởi tạo waitForEvent / waitForResponse TRƯỚC lệnh click()
 * [6] Thiết kế sạch class POM + Custom Fixture test.extend (await use + teardown)
 * [7] Triển khai đăng nhập 1 lần qua storageState & giữ .auth/ trong .gitignore
 * [8] Phân biệt sắc bén HTTP 400 vs 401 vs 403 & Idempotency của PUT vs POST
 * [9] Biết mở Trace Viewer điều tra 5 nguyên nhân Flaky & đặt if: always() trên CI
 * [10] Có sẵn 2 câu chuyện thực tế từ mục "Sổ Tay Lỗi Đã Sửa" để kể khi được hỏi kinh nghiệm!
 */`,
        },
        antiPatterns: [
          {
            bad: 'Trả lời lan man 5 phút không vào trọng tâm hoặc chỉ đọc thuộc lòng định nghĩa sách vở không có ví dụ.',
            good: 'Áp dụng công thức 60 giây: Chốt bản chất ngay câu đầu -> Giải thích cơ chế -> Kể ví dụ thực tế từng sửa lỗi (như lỗi Strict Mode hoặc thiếu `if: always()`).',
            reason: 'Người phỏng vấn luôn bị thuyết phục mạnh nhất bởi ứng viên có trải nghiệm thực hành thật sự.',
          },
          {
            bad: 'Gặp câu hỏi tính năng chưa từng dùng tới thì đoán mò nói bừa.',
            good: 'Thẳng thắn nhận phần chưa dùng thực tế nhưng nêu cách tiếp cận hợp lý dựa trên nguyên lý nền tảng đã biết của Playwright.',
            reason: 'Sự trung thực kèm tư duy suy luận logic luôn được điểm cộng lớn về thái độ làm nghề QA.',
          },
        ],
        interviewQA: [
          {
            q: 'Khi người phỏng vấn hỏi "Hãy kể một lỗi khó hoặc một cải tiến đáng nhớ nhất khi bạn viết Automation với Playwright", bạn nên cấu trúc câu trả lời thế nào?',
            a: 'Em dùng chính trải nghiệm thực hành đã ghi trong **Sổ Tay Lỗi Đã Sửa** theo cấu trúc ngắn gọn: Bối cảnh bài toán đang làm -> Triệu chứng lỗi gặp phải (ví dụ lỗi `Strict Mode Violation` khi bảng có nhiều nút trùng tên hoặc bài test flaky do kiểm tra đồng bộ sớm) -> Cách đọc Call log / Trace Viewer tìm ra gốc rễ -> Giải pháp chuẩn Playwright đã áp dụng và quy tắc rút ra để không bao giờ tái phạm.',
          },
        ],
      },
      myReport: null,
    },
  ],
};
