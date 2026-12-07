/**
 * AUTOBASE STUDY HUB v2 — CURRICULUM PART 1 (C01 -> C21)
 * Governed by SDD Single Source of Truth (specs/001-study-hub-v2-responsive/data-model.md)
 */
window.STUDY_HUB_PART1 = {
  profile: {
    learnerName: 'QA Automation Learner',
    targetRole: 'QA Automation Engineer / SDET (Playwright + TypeScript)',
    playwrightVersion: '1.65.2',
    lastUpdated: '2026-12-07 16:38',
  },

  stages: [
    {
      id: 'stage-1',
      number: '01',
      title: 'Tư Duy & Kiến Trúc Cốt Lõi',
      subtitle: 'Hiểu tận gốc kiến trúc Playwright, TypeScript/async và vì sao không cần sleep',
      color: '#2ead33',
    },
    {
      id: 'stage-2',
      number: '02',
      title: 'Làm Chủ Locator, Assertions & UI',
      subtitle: 'Chọn locator bền vững, Web-first assertions, lọc bảng, iframe, Shadow DOM, Events',
      color: '#0284c7',
    },
    {
      id: 'stage-3',
      number: '03',
      title: 'Thiết Kế Framework, POM & Auth',
      subtitle: 'Tổ chức code sạch theo POM, Custom Fixtures, storageState & Seed Data',
      color: '#4f46e5',
    },
    {
      id: 'stage-4',
      number: '04',
      title: 'API Testing, Network & Mocking',
      subtitle: 'Kết hợp UI + REST API, bắt gói tin ngầm và giả lập kịch bản lỗi server',
      color: '#7c3aed',
    },
    {
      id: 'stage-5',
      number: '05',
      title: 'Triệt Tiêu Flaky, Parallel & Visual',
      subtitle: 'Bắt bệnh test chập chờn, tăng tốc bằng Workers/Sharding, Visual & a11y',
      color: '#d97706',
    },
    {
      id: 'stage-6',
      number: '06',
      title: 'Git Workflow & CI/CD Thực Chiến',
      subtitle: 'Làm việc nhóm trên Git, GitHub Actions / GitLab CI, Secrets và cứu pipeline đỏ',
      color: '#dc2626',
    },
    {
      id: 'stage-7',
      number: '07',
      title: 'AI Agent, Bản Mới & Thực Chiến Senior',
      subtitle: 'So sánh Selenium/Cypress/Playwright, MCP/CLI, bản 1.65 & tình huống Senior',
      color: '#059669',
    },
  ],

  mistakesFixedLog: [
    {
      lessonId: 'C01',
      date: '2026-12-07',
      mistakeTitle: 'Đứt chuỗi Locator Chaining gây lỗi Strict Mode Violation',
      whatHappened:
        "Viết tách rời `await page.getByLabel('row').filter({ hasText: 'Pro' });` rồi dòng dưới gọi lại `await page.getByRole('button', { name: 'Select' }).click();` khiến Playwright tìm trên toàn trang thấy 2 nút Select.",
      howFixed:
        "Đổi sang `getByRole('row')` (vì thẻ <tr> có ARIA role là row) và nối liền mạch `.filter({ hasText: 'Pro' }).getByRole('button', { name: 'Select' }).click()`.",
      keyRule: 'Luôn nối chuỗi (chain) từ locator cha đã thu hẹp ngữ cảnh; Strict Mode của Playwright sẽ báo lỗi ngay nếu 1 locator khớp >1 phần tử.',
    },
    {
      lessonId: 'C01',
      date: '2026-12-07',
      mistakeTitle: 'Bổ sung lập luận ROI & Failure Isolation khi trả lời phỏng vấn',
      whatHappened:
        'Trả lời đúng ý chọn luồng cốt lõi ổn định & 1 test = 1 behavior, nhưng ban đầu thiếu từ khóa về chi phí bảo trì (Maintenance Cost / ROI) và lý do kỹ thuật.',
      howFixed:
        'Bổ sung 2 trụ cột: (1) Không automate UI đang đổi liên tục vì Maintenance Cost > lợi ích (âm ROI); (2) Tách 1 test = 1 behavior để không che khuất lỗi phía sau (Failure Isolation) và chạy song song nhanh trên nhiều workers.',
      keyRule: 'Đi phỏng vấn luôn kèm theo chữ "VÌ SAO" (ROI, Maintenance Cost, Failure Isolation, Parallel Workers).',
    },
  ],

  lessons: [
    // ===================== CHẶNG 1 =====================
    {
      id: 'C01',
      stageId: 'stage-1',
      level: 'junior',
      title: 'Manual vs Automation & Cấu trúc 3 phần của Test',
      status: 'mastered',
      keywords: ['One test = One behavior', 'AAA Pattern', 'Automation ROI', 'Maintenance Cost', 'Strict Mode'],
      oneLiner: 'Con người thiết kế kịch bản & săn lỗi mới; máy móc canh gác các luồng ổn định lặp đi lặp lại với quy tắc 1 bài test = 1 hành vi độc lập.',
      deepTheory: {
        analogy:
          'Hãy hình dung Manual QA giống như "Thám tử đi khảo sát hiện trường mới" (tư duy, đặt giả thuyết, đánh giá trải nghiệm mượt hay rối), còn Automation Test giống như "Hệ thống camera & chuông báo cháy tự động 24/7" lắp ở các lối đi chính đã xây xong. Bạn không lắp camera cố định vào bức tường ngày mai sẽ đập đi xây lại!',
        whyItMatters: [
          'Tránh cái bẫy tốn hàng tuần ngồi viết code cho tính năng mới tinh mà giao diện đổi mỗi ngày (chi phí sửa script lớn hơn chạy tay -> âm ROI).',
          'Giữ cho bộ test dễ đọc như một cuốn tài liệu sống: nhìn tên bài test fail là biết ngay chính xác tính năng nào bị hỏng trong 3 giây.',
        ],
        coreMechanics: [
          { term: '1. Arrange (Set up / Open)', detail: 'Đưa ứng dụng về điểm xuất phát sạch sẽ trước khi thao tác (`await page.goto("/")`, chuẩn bị dữ liệu đầu vào).' },
          { term: '2. Act (Action)', detail: 'Thực hiện ĐÚNG hành động nghiệp vụ chính muốn kiểm tra (`fill()`, `click()`, `check()`).' },
          { term: '3. Assert (Expect)', detail: 'Kiểm chứng kết quả hiển thị thực tế với mong đợi (`await expect(...).toHaveText(...)`). Thiếu `expect`, bài test chỉ là script bấm dạo vô nghĩa!' },
          { term: 'Triết lý One test = One behavior', detail: 'Mỗi hàm `test()` chỉ chứng minh đúng 1 hành vi để chạy song song nhanh và bài A có đỏ thì bài B, C vẫn chạy bình thường.' },
        ],
        codeWalkthrough: {
          caption: 'Giải phẫu 2 bài test độc lập chuẩn AAA (chạy thật trên Sandbox):',
          code: `import { test, expect } from '@playwright/test';

test('Thêm công việc mới vào danh sách', async ({ page }) => {
  // [1. ARRANGE] Mở trang chủ
  await page.goto('/');

  // [2. ACT] Nhập tên công việc theo Label và bấm nút theo Role
  await page.getByLabel('New task').fill('Học xong C01');
  await page.getByRole('button', { name: 'Add task' }).click();

  // [3. ASSERT] Kiểm tra thông báo trạng thái đổi đúng nội dung
  await expect(page.getByRole('status')).toHaveText('Added: Học xong C01');
});

test('Chọn gói cước Pro trong bảng Plans table', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('row').filter({ hasText: 'Pro' }).getByRole('button', { name: 'Select' }).click();
  await expect(page.getByTestId('selected-plan')).toHaveText('Selected: Pro');
});`,
        },
        antiPatterns: [
          {
            bad: 'Gộp Login + Thêm Task + Chọn Gói Cước + Xóa Tài Khoản vào chung 1 hàm `test()` dài 100 dòng.',
            good: 'Tách mỗi hành vi thành 1 hàm `test()` riêng biệt, độc lập dữ liệu.',
            reason: 'Mega-test hễ gãy ở dòng 10 là che khuất toàn bộ kết quả từ dòng 11–100 (Defect Masking) và không chạy song song được.',
          },
          {
            bad: 'Chỉ gọi `click()` thấy không văng lỗi đỏ là kết luận pass (Click-only test).',
            good: 'Luôn kết thúc bằng `await expect(...)` kiểm chứng thay đổi mà người dùng nhìn thấy.',
            reason: 'Nút bấm vẫn click được bình thường ngay cả khi API lưu dữ liệu phía sau bị lỗi 500!',
          },
        ],
        interviewQA: [
          {
            q: 'Nếu PM yêu cầu tự động hóa 100% toàn bộ test cases kể cả tính năng mới UI còn sửa mỗi ngày, bạn phản biện thế nào?',
            a: 'Em sẽ phân tích dưới góc độ Automation ROI: với UI chưa ổn định, chi phí sửa script (Maintenance Cost) sẽ lớn hơn thời gian chạy tay. Em đề xuất ưu tiên tự động hóa nhóm Smoke / Critical paths và Regression ổn định chạy lặp lại trên CI, còn tính năng mới dành nguồn lực QA cho Exploratory Testing.',
          },
          {
            q: 'Vì sao không nên gộp nhiều kịch bản kiểm thử vào chung 1 hàm test() cho đỡ mất công mở lại trang?',
            a: 'Vì 3 lý do kỹ thuật: (1) Failure Isolation — tránh việc bước trước lỗi làm che khuất toàn bộ các tính năng phía sau; (2) Khoanh vùng lỗi tức thì qua tên bài test; (3) Tận dụng cơ chế chạy song song trên nhiều Parallel Workers của Playwright.',
          },
        ],
      },
      myReport: {
        completedAt: '2026-12-07 14:41',
        interviewScore: '7.5 -> 10 / 10',
        testRunSummary: '6 passed (6.4s) trên cả 3 trình duyệt: Chromium, Firefox, WebKit (6 workers)',
        exerciseFile: 'practice/01-fundamentals/c01-exercise.spec.ts',
        yourTakeaway:
          'Nắm chắc tư duy chọn lọc test theo ROI, nguyên tắc 1 test = 1 behavior, và tự tay xử lý thành công lỗi thực tế Strict Mode Violation bằng kỹ thuật nối chuỗi getByRole("row").filter(...).',
      },
    },

    {
      id: 'C02',
      stageId: 'stage-1',
      level: 'junior',
      title: 'Kiến trúc Browser · BrowserContext · Page & Test Isolation',
      status: 'theory_done',
      keywords: ['Browser', 'BrowserContext', 'Page', 'Test Isolation', 'WebSocket / CDP', 'Multi-user Testing'],
      oneLiner: 'Vũ khí bí mật giúp Playwright tạo môi trường sạch tinh cho từng bài test chỉ trong vài mili-giây và test nhiều user cùng lúc cực dễ.',
      deepTheory: {
        analogy:
          'Hãy ví `Browser` là "Tòa nhà trình duyệt Chrome" (xây tòa nhà tốn vài giây nặng nề). `BrowserContext` giống như các "Căn phòng cách âm độc lập" bên trong tòa nhà đó (mở phòng mới chỉ tốn vài mili-giây, cookie phòng nào biết phòng nấy). Còn `Page` là từng "Cửa sổ/Tab" mở bên trong một căn phòng!',
        whyItMatters: [
          'Playwright chỉ bật `Browser` 1 lần trên mỗi worker rồi cấp cho từng bài test 1 `BrowserContext` mới tinh — nhanh gấp hàng chục lần tắt bật lại trình duyệt.',
          'Cho phép kiểm thử 2 vai trò tương tác trực tiếp trong cùng 1 bài test (Admin duyệt đơn, Member nhận thông báo ngay) chỉ với vài dòng code.',
        ],
        coreMechanics: [
          { term: 'Browser (Tiến trình trình duyệt)', detail: 'Instance của Chromium, Firefox hoặc WebKit. Nặng nhất nên được Worker khởi tạo 1 lần và tái sử dụng.' },
          { term: 'BrowserContext (Phiên ẩn danh cô lập)', detail: 'Cô lập hoàn toàn `cookies`, `localStorage`, `sessionStorage`, cache. Mỗi hàm `test()` mặc định nhận 1 `BrowserContext` mới rồi hủy ngay khi xong.' },
          { term: 'Page (Một Tab trình duyệt)', detail: '2 `Page` trong CÙNG 1 `BrowserContext` dùng chung cookie; 2 `Page` ở 2 `BrowserContext` KHÁC NHAU tách biệt hoàn toàn như 2 máy tính.' },
          { term: 'WebSocket / CDP vs WebDriver HTTP', detail: 'Playwright giữ kết nối 2 chiều liên tục qua WebSocket thay vì gửi từng HTTP request rời rạc qua Driver trung gian như Selenium truyền thống.' },
        ],
        codeWalkthrough: {
          caption: 'Tạo 2 người dùng độc lập (Admin & Guest) ngay trong cùng 1 bài test:',
          code: `import { test, expect } from '@playwright/test';

test('Admin và Guest hoạt động trên 2 phiên hoàn toàn tách biệt', async ({ browser }) => {
  const adminContext = await browser.newContext();
  const guestContext = await browser.newContext();

  const adminPage = await adminContext.newPage();
  const guestPage = await guestContext.newPage();

  await adminPage.goto('/');
  await adminPage.getByLabel('Email').fill('admin@autobase.local');
  await adminPage.getByLabel('Password').fill('Admin@123');
  await adminPage.getByRole('button', { name: 'Sign in' }).click();
  await expect(adminPage.getByTestId('session-badge')).toContainText('admin@autobase.local');

  await guestPage.goto('/');
  await expect(guestPage.getByTestId('session-badge')).toHaveText('Guest session');

  await adminContext.close();
  await guestContext.close();
});`,
        },
        antiPatterns: [
          {
            bad: 'Gọi `const browser = await chromium.launch()` bên trong từng bài test.',
            good: 'Nhận built-in fixture `{ page }` (1 user) hoặc `{ browser }` + `browser.newContext()` (nhiều user).',
            reason: 'Tự `launch()` rất chậm và bỏ qua toàn bộ cấu hình `baseURL`, `trace`, `video` trong `playwright.config.ts`.',
          },
          {
            bad: 'Viết `afterEach` đi xóa tay `localStorage.clear()` và `clearCookies()` để dọn cho bài sau.',
            good: 'Tin tưởng cơ chế Test Isolation mặc định (mỗi bài test đã là 1 `BrowserContext` mới).',
            reason: 'Xóa thủ công vừa thừa code vừa dễ bỏ sót IndexedDB hay HttpOnly cookies.',
          },
        ],
        interviewQA: [
          {
            q: 'Sự khác nhau giữa 2 Page nằm trong cùng 1 BrowserContext và 2 Page nằm ở 2 BrowserContext khác nhau là gì?',
            a: '2 Page trong cùng 1 BrowserContext chia sẻ chung cookies và localStorage (giống 2 tab của cùng 1 người dùng). Ngược lại, 2 Page thuộc 2 BrowserContext khác nhau được cô lập hoàn toàn như 2 máy tính độc lập, dùng để test kịch bản multi-user như Admin và Member tương tác trực tiếp.',
          },
        ],
      },
      myReport: null,
    },

    {
      id: 'C03',
      stageId: 'stage-1',
      level: 'junior',
      title: 'TypeScript thiết yếu, async/await & JS Event Loop cho QA',
      status: 'not_started',
      keywords: ['async / await', 'Promise', 'interface / type', 'for...of vs forEach', 'Microtask Queue', 'Destructuring'],
      oneLiner: 'Nắm trọn 20% kiến thức TypeScript và bất đồng bộ giúp bạn viết 80% code Playwright sạch, có gợi ý lệnh và không bao giờ dính lỗi thiếu await.',
      deepTheory: {
        analogy:
          'TypeScript giống như "vạch kẻ làn đường & biển báo sớm" ngay lúc bạn đang gõ code trong VS Code (gõ sai tên thuộc tính là gạch đỏ ngay trước khi chạy test). Còn `Promise` + `await` giống như "phiếu hẹn gọi món": bạn đưa lệnh `click()` cho trình duyệt và phải `await` đứng nhận món xong mới đi sang bước tiếp theo!',
        whyItMatters: [
          'Phỏng vấn Junior Automation luôn kiểm tra xem bạn có hiểu `const` vs `let`, khai báo kiểu `interface` cho dữ liệu test, và lý do phải dùng `await` hay chỉ copy-paste máy móc.',
          'Hiểu thứ tự Event Loop (`Sync -> Promise Microtask -> setTimeout`) và lỗi `forEach(async ...)` giúp bạn tránh được 90% lỗi đóng trình duyệt sớm.',
        ],
        coreMechanics: [
          { term: 'const vs let & Destructuring ({ page })', detail: 'Mặc định luôn dùng `const` cho biến không gán lại; chỉ dùng `let` cho biến đếm. Cú pháp `async ({ page }) =>` chính là Object Destructuring rút `page` từ hộp fixtures của Playwright.' },
          { term: 'TypeScript interface / type cho Test Data', detail: 'Định nghĩa khuôn mẫu dữ liệu (vd `interface UserCredentials { email: string; role: "admin" | "member" }`) giúp VS Code tự gợi ý code và chặn truyền sai kiểu.' },
          { term: 'Promise & async / await', detail: 'Mọi thao tác gửi sang trình duyệt đều bất đồng bộ và trả về `Promise`. Thiếu `await` khiến hàm `test()` kết thúc ngay trước khi thao tác kịp chạy!' },
          { term: 'Event Loop: Call Stack -> Microtask -> Macrotask', detail: 'Code đồng bộ chạy trước -> tiếp theo quét sạch hàng đợi `Promise` (Microtask) -> cuối cùng mới tới `setTimeout` (Macrotask). Trong vòng lặp UI luôn dùng `for...of`, cấm dùng `forEach(async)`.' },
        ],
        codeWalkthrough: {
          caption: 'Kết hợp TypeScript interface chuẩn mực với vòng lặp async for...of:',
          code: `import { test, expect } from '@playwright/test';

// Định nghĩa kiểu dữ liệu rõ ràng bằng TypeScript interface
interface TaskItem {
  title: string;
  shouldComplete?: boolean; // Dấu ? nghĩa là thuộc tính tùy chọn (optional)
}

test('Thêm tuần tự danh sách công việc bằng for...of', async ({ page }) => {
  const tasks: TaskItem[] = [
    { title: 'Ôn TypeScript cơ bản', shouldComplete: true },
    { title: 'Nắm chắc async/await' },
  ];

  await page.goto('/');

  // ĐÚNG: for...of thực sự dừng chờ từng lượt fill & click hoàn tất
  for (const item of tasks) {
    await page.getByLabel('New task').fill(item.title);
    await page.getByRole('button', { name: 'Add task' }).click();
    if (item.shouldComplete) {
      await page.getByRole('checkbox', { name: \`Done: \${item.title}\` }).check();
    }
  }

  await expect(page.getByRole('listitem')).toHaveCount(3); // 1 sẵn có + 2 mới thêm
});`,
        },
        antiPatterns: [
          {
            bad: 'Quên `await` trước assertion: `expect(page.getByRole("status")).toHaveText("Ready");`',
            good: 'Luôn đặt `await` trước mọi hàm trả về Promise: `await expect(...).toHaveText("Ready");`',
            reason: 'Quên `await` làm bài test thoát ra báo PASS xanh giả tạo ngay cả khi nội dung trên màn hình đang sai!',
          },
          {
            bad: 'Dùng `tasks.forEach(async (item) => { await page.fill(...); })` hoặc lạm dụng kiểu `: any` khắp nơi.',
            good: 'Dùng `for (const item of tasks)` và khai báo `interface` / `type` tường minh.',
            reason: '`forEach` bắn đồng loạt tất cả lệnh `fill` cùng 1 tích tắc gây loạn ô nhập liệu; còn `any` tắt bỏ hoàn toàn lưới bảo vệ của TypeScript.',
          },
        ],
        interviewQA: [
          {
            q: 'Tại sao không dùng được Array.forEach với async/await để click lần lượt từng phần tử trong Playwright, và bạn thay bằng gì?',
            a: 'Vì `forEach` không chờ các Promise trả về từ hàm callback `async`, khiến toàn bộ các lệnh click bị kích hoạt chồng chéo cùng lúc (race condition) và bài test kết thúc sớm. Em luôn thay bằng vòng lặp `for...of` để đảm bảo tuần tự, hoặc `Promise.all()` khi thực sự muốn chờ nhiều tác vụ độc lập song song.',
          },
          {
            q: 'Đoạn code `console.log(1); setTimeout(() => console.log(2), 0); Promise.resolve().then(() => console.log(3)); console.log(4);` in ra thứ tự nào?',
            a: 'Thứ tự in ra là `1 -> 4 -> 3 -> 2`. Vì `1` và `4` nằm trên Call Stack đồng bộ nên chạy ngay; sau đó Event Loop ưu tiên xử lý hết Microtask Queue (`Promise` in ra `3`) trước khi chuyển sang Macrotask/Timer Queue (`setTimeout` in ra `2`).',
          },
        ],
      },
      myReport: null,
    },

    {
      id: 'C04',
      stageId: 'stage-1',
      level: 'junior',
      title: 'Cơ chế Auto-waiting & 6 bước Actionability Checks',
      status: 'not_started',
      keywords: ['Auto-waiting', 'Actionability', 'Visible', 'Stable', 'Receives Events', 'inert (1.65)', 'Enabled'],
      oneLiner: 'Playwright không bấm mù quáng: trước mỗi cú click nó tự động kiểm tra đủ 6 điều kiện sẵn sàng như mắt và tay người thật.',
      deepTheory: {
        analogy:
          'Khi con người định bấm nút "Thanh toán": mắt phải thấy nút hiện ra (Visible), đợi hiệu ứng trượt dừng hẳn (Stable), không bị popup quảng cáo che mất (Receives Events), và nút không bị xám mờ (Enabled) rồi tay mới chạm xuống. Playwright làm tự động 100% chuỗi kiểm tra này trước mọi lệnh `click()` / `fill()`!',
        whyItMatters: [
          'Triệt tiêu hoàn toàn thói quen xấu `waitForTimeout(3000)` làm chậm bộ test và gây chập chờn.',
          'Giúp đọc hiểu Call log chính xác: Timeout khi click thường không phải do không tìm thấy nút, mà do nút đang `disabled` hoặc bị lớp màn mờ che lên trên.',
        ],
        coreMechanics: [
          { term: '1. Attached & 2. Visible', detail: 'Phần tử đã gắn vào DOM, có khung kích thước > 0, không bị `display: none` hay `visibility: hidden`.' },
          { term: '3. Stable', detail: 'Tọa độ đứng yên liên tục qua ít nhất 2 animation frames — chống bấm trượt khi drawer/modal đang trượt!' },
          { term: '4. Receives Pointer Events', detail: 'Hit-test tại tâm phần tử xác nhận không bị overlay che khuất và không nằm trong vùng mang thuộc tính `inert` (Playwright 1.65+).' },
          { term: '5. Enabled & 6. Editable', detail: 'Không bị `disabled` / `aria-disabled="true"`, và riêng với `fill()` thì không bị `readonly`.' },
        ],
        codeWalkthrough: {
          caption: 'Nút bị khóa 600ms mới mở — Playwright tự canh đúng khoảnh khắc mở khóa để bấm ngay:',
          code: `test('Auto-waiting tự chờ nút hết disabled mà không cần sleep', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Prepare Submit (600ms delay)' }).click();

  // Nút Confirm Order đang disabled trong 600ms đầu; click() tự chờ bước Enabled hoàn tất rồi bấm ngay!
  await page.getByRole('button', { name: 'Confirm Order' }).click();
  await expect(page.getByRole('status')).toHaveText('Order confirmed!');
});`,
        },
        antiPatterns: [
          {
            bad: 'Thêm `await page.waitForTimeout(2000)` trước mỗi lệnh `click()`.',
            good: 'Để Auto-waiting tự làm việc và dùng Web-first assertions.',
            reason: 'Cứng nhắc tốn thời gian vô ích khi máy nhanh, nhưng vẫn fail khi CI lag quá 2 giây.',
          },
          {
            bad: 'Thấy click bị kẹt là thêm ngay `click({ force: true })` để ép bấm xuyên qua.',
            good: 'Kiểm tra xem có popup/loading overlay nào đang che nút để đóng hoặc chờ nó biến mất đúng luồng người dùng.',
            reason: '`force: true` bỏ qua kiểm tra Actionability, khiến test bấm xuyên qua cả giao diện bị lỗi mà người dùng thật không tài nào bấm được!',
          },
        ],
        interviewQA: [
          {
            q: 'Khi lệnh locator.click() báo lỗi Timeout 30000ms, điều đó có đồng nghĩa là không tìm thấy phần tử không?',
            a: 'Không ạ. Playwright kiểm tra đủ các điều kiện Actionability: Attached, Visible, Stable, Receives Events (không bị che hoặc inert), và Enabled. Rất nhiều khi Call log ghi rõ đã resolve thấy thẻ `<button>`, nhưng bị timeout do nút vẫn đang `disabled` hoặc bị một lớp modal backdrop che lên trên.',
          },
        ],
      },
      myReport: null,
    },

    {
      id: 'C05',
      stageId: 'stage-1',
      level: 'junior',
      title: 'Tổ chức Test & Các Modifiers dễ nhầm (step, only, skip, fixme, slow)',
      status: 'not_started',
      keywords: ['test.describe', 'test.step', 'test.only', 'forbidOnly', 'test.skip', 'test.fixme', 'test.slow'],
      oneLiner: 'Bộ công cụ đánh dấu, chia bước báo cáo và quản lý vòng đời bài test chuyên nghiệp khi làm việc nhóm.',
      deepTheory: {
        analogy:
          '`test.describe()` như các ngăn tủ phân loại hồ sơ; `test.step()` là mục lục từng bước rõ ràng khi mở HTML Report; còn `only`, `skip`, `fixme`, `slow` là các nhãn dán trạng thái để điều phối hệ thống chạy tự động trên CI.',
        whyItMatters: [
          'Quên xóa `test.only` khi push code mà thiếu `forbidOnly` sẽ làm vô hiệu hóa cả trăm bài test còn lại trên CI mà không ai hay biết.',
          'Phân biệt chuẩn `test.skip` và `test.fixme` thể hiện quy trình quản lý bug bài bản trong dự án Agile.',
        ],
        coreMechanics: [
          { term: 'test.step("Tên bước", async () => ...)', detail: 'Gom nhóm các dòng thao tác thành từng bước nghiệp vụ dễ đọc trên HTML Report và Trace Viewer.' },
          { term: 'test.only + forbidOnly: !!process.env.CI', detail: 'Chỉ chạy 1 bài khi debug local, nhưng bắt buộc chặn báo đỏ trên CI bằng cấu hình `forbidOnly`.' },
          { term: 'test.skip(condition, reason)', detail: 'Chủ động bỏ qua bài test vì không áp dụng cho trình duyệt/môi trường hiện tại.' },
          { term: 'test.fixme(condition, "BUG-123...")', detail: 'Đánh dấu bài test tạm dừng do ĐANG CÓ BUG THẬT của sản phẩm chờ sửa, giúp thống kê rõ nợ kỹ thuật.' },
        ],
        codeWalkthrough: {
          caption: 'Viết bài test có gắn tag, chia step mạch lạc và skip có điều kiện:',
          code: `test.describe('Quản lý công việc', () => {
  test('Hoàn thành công việc mới tạo', { tag: ['@smoke'] }, async ({ page, browserName }) => {
    test.skip(browserName === 'webkit', 'Tính năng này chưa hỗ trợ Safari ở phase 1');

    await test.step('Thêm công việc mới', async () => {
      await page.goto('/');
      await page.getByLabel('New task').fill('Học Modifiers');
      await page.getByRole('button', { name: 'Add task' }).click();
    });

    await test.step('Đánh dấu hoàn thành và kiểm tra trạng thái', async () => {
      await page.getByRole('checkbox', { name: 'Done: Học Modifiers' }).check();
      await expect(page.getByRole('status')).toHaveText('Updated: Học Modifiers');
    });
  });
});`,
        },
        antiPatterns: [
          {
            bad: 'Comment `//` hoặc xóa bài test đang bị fail do bug sản phẩm để lấy báo cáo xanh.',
            good: 'Đánh dấu `test.fixme(true, "JIRA-405: Bug lưu trạng thái")` để theo dõi trên mỗi lần chạy báo cáo.',
            reason: 'Comment code làm cả nhóm quên mất sự tồn tại của kịch bản đó và bỏ lọt lỗi hồi quy.',
          },
          {
            bad: 'Tắt `forbidOnly` trong `playwright.config.ts`.',
            good: 'Luôn bật `forbidOnly: !!process.env.CI` kết hợp pre-commit check.',
            reason: 'Ngăn chặn rủi ro chí mạng khi cả pipeline CI chỉ chạy đúng 1 bài `.only` mà vẫn báo thành công.',
          },
        ],
        interviewQA: [
          {
            q: 'Bạn phân biệt cách dùng test.skip() và test.fixme() trong dự án thực tế như thế nào?',
            a: 'Em dùng `test.skip()` khi kịch bản đó hợp lệ nhưng không áp dụng cho ngữ cảnh đang chạy (ví dụ bài test thanh toán thật không chạy trên Production). Còn `test.fixme()` dùng khi bài test đang bị gãy do một bug thật của ứng dụng chưa được sửa xong, kèm mã ticket Jira để team theo dõi mở lại.',
          },
        ],
      },
      myReport: null,
    },

    {
      id: 'C06',
      stageId: 'stage-1',
      level: 'junior',
      title: 'Timeouts & Quy trình Debug chuẩn với Trace Viewer',
      status: 'not_started',
      keywords: ['Test Timeout (30s)', 'Expect Timeout (5s)', 'Trace Viewer', 'on-first-retry', 'UI Mode'],
      oneLiner: 'Hộp đen du hành thời gian ghi lại toàn bộ DOM thật, gói tin mạng và ảnh chụp trước/sau từng cú bấm khi bài test vấp ngã.',
      deepTheory: {
        analogy:
          'Trace Viewer giống như "Hộp đen máy bay": bình thường bay êm ả thì không tốn bộ nhớ ghi chép, nhưng hễ có sự cố phải bay lại lần retry là nó chụp nguyên hiện trường DOM HTML, Console, Network và điểm đỏ nơi chuột click tại từng mili-giây!',
        whyItMatters: [
          'Giúp bạn trả lời xuất sắc câu hỏi phỏng vấn: "Test fail trên CI mà máy local chạy hoài vẫn pass thì em debug bằng cách nào?".',
          'Hiểu rõ 2 tầng Timeout (30s cho cả bài vs 5s cho riêng lệnh `expect`) giúp không cấu hình sai làm treo cứng pipeline.',
        ],
        coreMechanics: [
          { term: 'Test Timeout (30s) vs Expect Timeout (5s)', detail: 'Test timeout khống chế tổng thời gian cả bài; Expect timeout là thời gian thử lại tối đa cho 1 câu `await expect(loc).toBeVisible()`.' },
          { term: "trace: 'on-first-retry'", detail: 'Chế độ chuẩn vàng trên CI: lần đầu pass không tốn tài nguyên; chỉ ghi hộp đen `trace.zip` khi bài test fail và chạy retry lần 1.' },
          { term: 'DOM Snapshot (Before / Action / After)', detail: 'Khác với ảnh tĩnh, DOM Snapshot trong Trace Viewer là cây HTML sống — bạn mở DevTools soi selector ngay trên đó được luôn!' },
          { term: 'Thứ tự Debug nhanh nhất', detail: '1. Xem lỗi trên HTML Report -> 2. Mở `npx playwright show-trace trace.zip` -> 3. Chạy local với `--ui` hoặc `--debug`.' },
        ],
        codeWalkthrough: {
          caption: 'Nới timeout cục bộ đúng chỗ cần thiết và mở Trace Viewer:',
          code: `// Chỉ tăng timeout lên 12s cho riêng thông báo xuất báo cáo nặng (các bước khác giữ nguyên 5s nhạy bén)
await expect(page.getByRole('status')).toHaveText('Report generated', { timeout: 12_000 });

// Mở file hộp đen tải từ CI về máy tính:
// npx playwright show-trace test-results/.../trace.zip`,
        },
        antiPatterns: [
          {
            bad: 'Nâng `timeout: 180_000` (3 phút) toàn cục trong `playwright.config.ts` chỉ vì 1 màn hình tải chậm.',
            good: 'Giữ mặc định 30s/5s toàn cục, chỉ dùng `test.slow()` hoặc `{ timeout: 15_000 }` tại đúng bước thực sự nặng.',
            reason: 'Timeout toàn cục quá lớn khiến mỗi khi giao diện bị lỗi thật, cả dàn CI phải ngồi treo chờ đủ 3 phút/bài mới báo đỏ!',
          },
          {
            bad: 'Bật `trace: "on"` cho toàn bộ 500 bài test trên CI mọi lúc.',
            good: 'Dùng `trace: "on-first-retry"` trên CI và `--ui` khi viết code ở local.',
            reason: '`trace: "on"` làm chậm tốc độ chạy và tốn hàng GB dung lượng lưu trữ cho cả những bài luôn pass.',
          },
        ],
        interviewQA: [
          {
            q: 'Tại sao trên CI chúng ta nên cấu hình trace: "on-first-retry" thay vì "on" hoặc "off"?',
            a: 'Nếu để `off` thì khi có lỗi chập chờn trên CI sẽ không có bằng chứng để điều tra; nếu để `on` thì mọi bài pass đều phải nén DOM và ảnh gây chậm pipeline. `on-first-retry` là điểm cân bằng tối ưu: không tốn chi phí cho các bài pass ngay lần đầu, nhưng tự động thu thập trọn bộ hộp đen DOM, Network và Console ngay khi có bài vấp lỗi phải retry.',
          },
        ],
      },
      myReport: null,
    },

    // ===================== CHẶNG 2 =====================
    {
      id: 'C07',
      stageId: 'stage-2',
      level: 'junior',
      title: 'Thang ưu tiên Locator ("Locator Ladder") & Quy tắc Strict Mode',
      status: 'not_started',
      keywords: ['getByRole', 'getByLabel', 'getByPlaceholder', 'getByText', 'getByTestId', 'Strict Mode'],
      oneLiner: 'Tìm phần tử giống hệt cách mắt người dùng đọc giao diện — kể cả Dev đổi sạch tên class CSS thì bài test của bạn vẫn chạy xanh.',
      deepTheory: {
        analogy:
          'Dùng XPath kiểu `/div[2]/span[1]/button` giống như chỉ đường bằng cách "đếm viên gạch thứ 47 rồi rẽ trái" — ai lát lại sân là lạc ngay! Còn `getByRole("button", { name: "Sign in" })` giống như chỉ thẳng "Tìm cái nút có biển hiệu Sign in" — dù nút đó dời sang góc nào hay sơn màu gì cũng tìm trúng và còn kiểm chứng luôn tính năng trợ năng cho người dùng thật!',
        whyItMatters: [
          'Locator xấu là nguyên nhân số 1 làm bộ Automation gãy hàng loạt mỗi lần đội Frontend nâng cấp giao diện.',
          'Hiểu cơ chế `Strict Mode` giúp bạn xử lý ngay lập tức lỗi `resolved to 2 elements` thường gặp nhất khi đi làm.',
        ],
        coreMechanics: [
          { term: 'Bậc 1 (Ưu tiên cao nhất): getByRole(role, { name })', detail: 'Dựa trên vai trò ngữ nghĩa chuẩn W3C ARIA (`button`, `textbox`, `checkbox`, `link`, `heading`, `row`, `status`).' },
          { term: 'Bậc 2: getByLabel() & getByPlaceholder()', detail: 'Chuẩn nhất cho các ô nhập liệu biểu mẫu (`<label for="...">Email</label>`).' },
          { term: 'Bậc 3: getByText() / getByAltText() / getByTitle()', detail: 'Tìm đoạn văn bản hiển thị, ảnh có mô tả `alt`, hoặc icon có `title`.' },
          { term: 'Bậc 4: getByTestId() -> Cuối cùng mới tới CSS / XPath', detail: 'Dùng `data-testid` cho các vùng đồ thị/thẻ động không có nhãn chữ cố định; hạn chế tối đa CSS class hoặc XPath theo cấu trúc DOM.' },
          { term: 'Cơ chế Strict Mode', detail: 'Khi gọi hành động (`click`, `fill`) mà locator khớp từ 2 phần tử trở lên, Playwright lập tức báo lỗi chứ KHÔNG tự bấm bừa phần tử đầu tiên!' },
        ],
        codeWalkthrough: {
          caption: 'So sánh cách viết Locator ngữ nghĩa sáng rõ trên form đăng nhập Sandbox:',
          code: `test('Đăng nhập bằng hệ thống Semantic Locators chuẩn', async ({ page }) => {
  await page.goto('/');

  // Bậc 2: Ô input gắn với thẻ <label>
  await page.getByLabel('Email').fill('member@autobase.local');
  await page.getByLabel('Password').fill('Member@123');

  // Bậc 1: Nút bấm theo đúng vai trò và tên hiển thị cho người dùng
  await page.getByRole('button', { name: 'Sign in' }).click();

  // Bậc 4: Khu vực huy hiệu trạng thái động gắn data-testid
  await expect(page.getByTestId('session-badge')).toContainText('member@autobase.local');
});`,
        },
        antiPatterns: [
          {
            bad: 'Dùng CSS theo class giao diện: `page.locator("form.login > button.bg-green-600.px-4").click()`',
            good: 'Dùng `page.getByRole("button", { name: "Sign in" }).click()`',
            reason: 'Frontend đổi Tailwind class từ `bg-green-600` sang `bg-emerald-700` là CSS selector gãy ngay dù nút vẫn y nguyên!',
          },
          {
            bad: 'Thấy lỗi Strict Mode `resolved to 2 elements` là vội vàng gắn `.first()` cho qua chuyện.',
            good: 'Thu hẹp vùng cha có ý nghĩa (ví dụ `page.getByRole("region", { name: "Login" }).getByRole(...)`).',
            reason: '`.first()` là cách bấm mù — nếu ngày mai có thêm nút khác chèn lên đầu trang, bài test sẽ bấm nhầm nút mà không báo rõ nguyên nhân.',
          },
        ],
        interviewQA: [
          {
            q: 'Tại sao Playwright khuyến khích dùng getByRole hơn cả getByTestId, và khi nào thì bạn dùng getByTestId?',
            a: 'Vì `getByRole` kiểm chứng giao diện đúng như cách người dùng thật và trình đọc màn hình tương tác: nếu nút bấm bị mất chữ hoặc sai thẻ ngữ nghĩa thì test phát hiện được ngay, trong khi `data-testid` là thuộc tính ẩn người dùng không nhìn thấy. Em dùng `getByTestId` khi phần tử có nội dung chữ thay đổi động liên tục (như số dư ví, mã đơn hàng, biểu đồ) hoặc không có vai trò ngữ nghĩa riêng.',
          },
        ],
      },
      myReport: null,
    },

    {
      id: 'C08',
      stageId: 'stage-2',
      level: 'junior',
      title: 'Web-First Assertions vs Non-Retrying Checks',
      status: 'not_started',
      keywords: ['Web-first Assertions', 'toBeVisible()', 'isVisible()', 'toHaveText()', 'expect.soft()'],
      oneLiner: 'Bí quyết số 1 xóa sổ lỗi chập chờn: luôn dùng các câu lệnh expect biết tự động kiên nhẫn thử lại thay vì chụp vội kết quả ở 0 mili-giây.',
      deepTheory: {
        analogy:
          'Gọi `await locator.isVisible()` giống như bạn vừa bấm chuông cửa được 0.01 giây đã chụp ảnh kết luận "Chủ nhà đi vắng!". Còn `await expect(locator).toBeVisible()` giống như bấm chuông rồi đứng kiên nhẫn đợi tối đa 5 giây — hễ chủ nhà mở cửa ở giây thứ 0.8 là ghi nhận thành công ngay lập tức!',
        whyItMatters: [
          'Đây là câu hỏi phân loại ứng viên kinh điển nhất ở mọi buổi phỏng vấn Playwright.',
          'Chỉ một dòng viết nhầm `expect(await loc.isVisible()).toBe(true)` cũng đủ biến bài test ngon lành thành bài Flaky đỏ ngẫu nhiên trên CI.',
        ],
        coreMechanics: [
          { term: 'Web-First (Auto-retrying) Assertions', detail: 'Truyền trực tiếp đối tượng `Locator` hoặc `Page` vào `await expect(locator).toBeVisible()` / `toHaveText()` / `toBeEnabled()` / `toHaveCount()`. Playwright tự lặp kiểm tra đến khi khớp hoặc hết 5s.' },
          { term: 'Non-Retrying Methods (Chụp tức thì)', detail: 'Các hàm như `isVisible()`, `isEnabled()`, `textContent()`, `count()` trả giá trị ngay tại khoảnh khắc gọi — KHÔNG chờ giao diện cập nhật.' },
          { term: 'Phủ định chuẩn với .not', detail: 'Muốn chờ hộp thoại biến mất, viết `await expect(modal).toBeHidden()` hoặc `await expect(modal).not.toBeVisible()` (tự động chờ cho tới khi nó đóng hẳn).' },
          { term: 'Soft Assertions: expect.soft()', detail: 'Khi kiểm tra 5 trường thông tin trên 1 thẻ chi tiết, `await expect.soft(...)` giúp nếu trường số 1 sai thì vẫn kiểm tra nốt trường 2–5 rồi mới báo lỗi tổng hợp cuối bài.' },
        ],
        codeWalkthrough: {
          caption: 'So sánh trực tiếp Web-first assertion chuẩn và Soft assertions:',
          code: `test('Kiểm chứng trạng thái bất đồng bộ không bao giờ bị flaky', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Prepare Submit (600ms delay)' }).click();

  // CHUẨN: Tự động thử lại liên tục trong suốt 600ms cho tới khi nút sáng lên!
  const confirmBtn = page.getByRole('button', { name: 'Confirm Order');
  await expect(confirmBtn).toBeEnabled();

  // Dùng expect.soft khi muốn gom kiểm tra nhiều thông tin tĩnh trên cùng màn hình
  await expect.soft(page.getByRole('heading', { level: 1 })).toHaveText('AutoBase Practice Lab');
  await expect.soft(page.getByRole('status')).toHaveText('Ready to confirm');
});`,
        },
        antiPatterns: [
          {
            bad: 'Viết `expect(await confirmBtn.isEnabled()).toBe(true)` ngay sau cú click kích hoạt bất đồng bộ.',
            good: 'Viết `await expect(confirmBtn).toBeEnabled()` (đặt `await` ở ngoài `expect`, truyền thẳng `Locator`).',
            reason: '`await confirmBtn.isEnabled()` trả về `false` ngay ở mili-giây thứ 1 trước khi timer/API 600ms kịp chạy xong!',
          },
          {
            bad: 'Viết `expect((await list.all()).length).toBe(5)` khi danh sách đang tải dữ liệu.',
            good: 'Viết `await expect(list).toHaveCount(5)`.',
            reason: '`.all()` chụp danh sách ngay lập tức khi mới render được 0 hoặc 2 dòng, còn `toHaveCount(5)` tự chờ đủ 5 dòng.',
          },
        ],
        interviewQA: [
          {
            q: 'Giải thích sự khác nhau giữa `await expect(locator).toBeVisible()` và `expect(await locator.isVisible()).toBe(true)`?',
            a: '`await expect(locator).toBeVisible()` là Web-first assertion có cơ chế auto-retry: Playwright liên tục truy vấn lại DOM cho tới khi phần tử hiển thị hoặc hết expect timeout (mặc định 5s). Ngược lại, `await locator.isVisible()` chỉ kiểm tra đúng 1 lần tức thì không chờ đợi, nên nếu UI cần vài trăm ms để render xong sau API call thì test sẽ bị fail giả tạo (flaky).',
          },
        ],
      },
      myReport: null,
    },

    {
      id: 'C09',
      stageId: 'stage-2',
      level: 'junior',
      title: 'Filtering, Chaining & Scoping nâng cao',
      status: 'not_started',
      keywords: ['locator.filter()', 'has / hasText', '.and() / .or()', 'locator.visible() (1.63)', 'locator.within() (1.64)'],
      oneLiner: 'Định vị chính xác đúng chiếc nút nằm trong dòng dữ liệu bạn cần giữa hàng chục dòng giống hệt nhau trên bảng.',
      deepTheory: {
        analogy:
          'Khi tìm bạn trong lớp học có 5 người cùng tên "Minh", bạn không chỉ đại "người tên Minh ngồi bàn số 2" (hôm sau đổi chỗ là gọi nhầm!), mà bạn khoanh vùng: "Tìm bàn nào có bạn đeo kính ngồi cạnh (filter), rồi gọi bạn Minh ở bàn đó (chaining)".',
        whyItMatters: [
          'Hầu hết ứng dụng thực tế (quản lý đơn hàng, giỏ hàng, bảng người dùng) đều có hàng chục nút `Edit`, `Delete`, `Select` giống hệt nhau trên cùng màn hình.',
          'Nắm thêm `.visible()` (1.63) và `.within()` (1.64) giúp bạn xử lý gọn các DOM phức tạp có phần tử ẩn trùng lặp trên mobile/desktop.',
        ],
        coreMechanics: [
          { term: 'locator.filter({ hasText, has, hasNot })', detail: 'Lọc giữ lại phần tử cha chứa đoạn chữ cụ thể hoặc chứa một `Locator` con cụ thể bên trong.' },
          { term: 'Chaining (cha.getByRole(...))', detail: 'Từ phần tử cha đã lọc duy nhất, gọi tiếp `.getByRole(...)` để thao tác đúng nút con bên trong phạm vi đó.' },
          { term: 'Toán tử kết hợp .and() / .or()', detail: '`.and()` bắt buộc thỏa mãn cả 2 điều kiện trên cùng phần tử; `.or()` hữu ích khi giao diện có thể hiện 1 trong 2 trạng thái (vd banner mới hoặc nút chính).' },
          { term: 'locator.visible() & locator.within()', detail: '`.visible()` (1.63) loại bỏ các bản sao đang bị ẩn trong DOM; `.within(row)` (1.64) giới hạn phép lấy vị trí bên trong từng dòng cha.' },
        ],
        codeWalkthrough: {
          caption: 'Chọn đúng nút Select của gói Pro trong bảng mà không bao giờ sợ đảo thứ tự dòng:',
          code: `test('Lọc chính xác dòng dữ liệu trong bảng và lọc bỏ nút ẩn', async ({ page }) => {
  await page.goto('/');

  // 1. Khoanh vùng dòng (row) chứa chữ 'Pro' rồi bấm nút 'Select' nằm trong dòng đó
  const proRow = page.getByRole('row').filter({ hasText: 'Pro' });
  await proRow.getByRole('button', { name: 'Select' }).click();
  await expect(page.getByTestId('selected-plan')).toHaveText('Selected: Pro');

  // 2. Nút 'Delete all' có trong HTML nhưng đang gắn thuộc tính hidden
  await expect(page.locator('#delete-all-hidden')).toBeHidden();
});`,
        },
        antiPatterns: [
          {
            bad: 'Đếm thứ tự cứng: `await page.getByRole("button", { name: "Select" }).nth(1).click()`',
            good: 'Lọc theo dữ liệu nghiệp vụ: `page.getByRole("row").filter({ hasText: "Pro" }).getByRole("button", { name: "Select" }).click()`',
            reason: 'Chỉ cần Admin thêm gói "Trial" lên đầu bảng là `.nth(1)` bấm nhầm sang gói khác ngay lập tức!',
          },
          {
            bad: 'Viết selector trần `:has-text("Pro")` không gắn thẻ cụ thể.',
            good: 'Gắn rõ vai trò `page.getByRole("row").filter({ hasText: "Pro" })`.',
            reason: '`:has-text()` đứng một mình sẽ khớp luôn cả thẻ `<body>` và `<html>` bên ngoài vì chúng cũng chứa chữ "Pro"!',
          },
        ],
        interviewQA: [
          {
            q: 'Trên bảng danh sách có 20 đơn hàng, mỗi dòng đều có nút "Hủy đơn". Bạn làm sao click đúng nút của đơn hàng mã #ORD-105?',
            a: 'Em không dùng chỉ số `.nth()` hay XPath nối dài, mà kết hợp `getByRole` với `filter` và chaining: `await page.getByRole("row").filter({ hasText: "#ORD-105" }).getByRole("button", { name: "Hủy đơn" }).click()`. Cách này vừa đọc dễ hiểu vừa bền vững dù đơn hàng nằm ở dòng thứ mấy.',
          },
        ],
      },
      myReport: null,
    },

    {
      id: 'C10',
      stageId: 'stage-2',
      level: 'junior',
      title: 'Các thao tác Input & Bẫy Hydration / networkidle',
      status: 'not_started',
      keywords: ['fill()', 'pressSequentially()', 'check() / selectOption()', 'SSR Hydration', 'networkidle Anti-pattern'],
      oneLiner: 'Chọn đúng cách gõ phím cho từng loại ô nhập và hóa giải căn bệnh "nút hiện ra rồi mà bấm vào không có phản hồi gì" trên web hiện đại.',
      deepTheory: {
        analogy:
          'Bẫy **SSR Hydration** (trên Next.js / Nuxt / Remix) giống như cửa hàng sáng sớm đã kéo cửa kính trưng bày sản phẩm sáng trưng (HTML tĩnh tải về rồi), nhưng nhân viên thu ngân bên trong vẫn đang bật máy tính (file JS chưa gắn xong sự kiện `onClick`). Bạn lao vào bấm nút lúc đó thì nút lún xuống nhưng chẳng có chuyện gì xảy ra!',
        whyItMatters: [
          'Phân biệt `fill()` và `pressSequentially()` là câu hỏi thực hành quen thuộc khi test ô nhập mã OTP hoặc ô tìm kiếm gợi ý từ khóa.',
          'Biết lý do Playwright chính thức khuyên tránh `waitForLoadState("networkidle")` chứng tỏ bạn có kinh nghiệm thực chiến với ứng dụng SPA/SSR hiện đại.',
        ],
        coreMechanics: [
          { term: 'fill("text") — Chuẩn cho 95% biểu mẫu', detail: 'Xóa sạch giá trị cũ và gán thẳng chuỗi mới kèm sự kiện `input`/`change` chỉ trong 1 bước cực nhanh.' },
          { term: 'pressSequentially("1234", { delay })', detail: 'Mô phỏng gõ từng phím vật lý một, bắn đủ `keydown` -> `keypress` -> `input` -> `keyup` cho từng ký tự (dùng cho OTP, auto-suggest).' },
          { term: 'check() / uncheck() & selectOption()', detail: '`check()` an toàn hơn `click()` cho checkbox vì nếu ô đã tick sẵn thì nó giữ nguyên chứ không bấm ngược thành bỏ chọn!' },
          { term: 'Tránh bẫy Hydration & networkidle', detail: 'Không chờ bằng `networkidle` (dễ treo vô tận vì analytics/websocket/polling). Thay vào đó chờ tín hiệu UI sẵn sàng thực sự (`toBeEnabled`, spinner ẩn đi) trước khi tương tác.' },
        ],
        codeWalkthrough: {
          caption: 'Kiểm chứng sự khác biệt rõ rệt giữa fill() và pressSequentially() trên bộ đếm phím Sandbox:',
          code: `test('Phân biệt fill và pressSequentially trên ô OTP', async ({ page }) => {
  await page.goto('/');
  const otpInput = page.getByLabel(/OTP Keypress Counter/);

  // 1. fill() bơm thẳng giá trị nên không kích hoạt từng sự kiện keydown
  await otpInput.fill('9999');
  await expect(page.getByTestId('keydown-count')).toHaveText('0');

  // 2. pressSequentially() gõ từng phím nên bộ đếm keydown tăng đúng 4 lần!
  await otpInput.clear();
  await otpInput.pressSequentially('1234');
  await expect(page.getByTestId('keydown-count')).toHaveText('4');
});`,
        },
        antiPatterns: [
          {
            bad: 'Dùng `locator.click()` để đánh dấu vào ô Checkbox không rõ trạng thái ban đầu.',
            good: 'Dùng `await locator.check()` khi muốn bật và `await locator.uncheck()` khi muốn tắt.',
            reason: 'Nếu checkbox mặc định đã được tick sẵn từ dữ liệu cũ, `click()` sẽ vô tình tắt nó đi làm sai kết quả test!',
          },
          {
            bad: 'Gọi `await page.waitForLoadState("networkidle")` sau mỗi lệnh `goto()`.',
            good: 'Assert trực tiếp phần tử chính của màn hình hiển thị và sẵn sàng (`await expect(heading).toBeVisible()`).',
            reason: '`networkidle` đợi 500ms không có bất kỳ kết nối mạng nào — vừa làm chậm mỗi trang tối thiểu 0.5s, vừa bị treo cứng nếu web có chat live hoặc tracking ngầm.',
          },
        ],
        interviewQA: [
          {
            q: 'Khi nào bạn dùng pressSequentially() thay vì fill(), và vì sao tài liệu Playwright khuyên không dùng waitForLoadState("networkidle")?',
            a: 'Em dùng `fill()` cho hầu hết form thông thường vì tốc độ nhanh và tự xóa chữ cũ; chỉ dùng `pressSequentially()` khi UI lắng nghe sự kiện bàn phím từng ký tự như ô chia 6 số OTP hoặc dropdown gợi ý tìm kiếm theo từng chữ gõ. Còn `networkidle` bị khuyên tránh vì các web hiện đại thường duy trì WebSocket, polling hoặc gửi analytics liên tục khiến mạng không bao giờ rảnh 500ms dẫn tới timeout vô lý.',
          },
        ],
      },
      myReport: null,
    },

    {
      id: 'C11',
      stageId: 'stage-2',
      level: 'junior',
      title: 'Multi-Tab / Popup, Dialogs & Upload / Download File',
      status: 'not_started',
      keywords: ["waitForEvent('popup')", "page.once('dialog')", 'setInputFiles()', "waitForEvent('download')"],
      oneLiner: 'Quy tắc "Đặt lưới hứng bóng TRƯỚC khi sút": bí quyết xử lý mượt mọi hộp thoại cảnh báo, cửa sổ bật lên và tệp tải về.',
      deepTheory: {
        analogy:
          'Bắt sự kiện `popup`, `download` hay `dialog` giống như chụp ảnh pháo hoa: bạn phải **bấm máy quay chờ sẵn TRƯỚC khi châm ngòi nổ**! Nếu bạn đợi `await click()` chạy xong rồi dòng dưới mới gọi `waitForEvent("download")`, thì quả pháo đã nổ xong từ đời nào và bạn sẽ đứng chờ trong vô vọng tới hết 30 giây!',
        whyItMatters: [
          'Lỗi đặt `waitForEvent` sau lệnh `click()` là lỗi phổ biến nhất khiến ứng viên bị treo code ngay trong bài thi Live Coding.',
          'Biết hành vi mặc định của Playwright là tự động `dismiss` (bấm Hủy) hộp thoại `window.confirm()` giúp bạn không mất hàng giờ tìm hiểu vì sao bấm nút Xóa mà dữ liệu không xóa.',
        ],
        coreMechanics: [
          { term: 'Hộp thoại Alert / Confirm / Prompt', detail: 'Mặc định Playwright tự đóng (Cancel/Dismiss) mọi dialog để tránh treo trang. Muốn bấm OK, phải đăng ký `page.once("dialog", d => d.accept())` TRƯỚC cú click.' },
          { term: 'Tab mới / Popup (target="_blank")', detail: 'Khởi tạo `const popupPromise = page.waitForEvent("popup")` trước khi click link, sau đó `const newTab = await popupPromise` để điều khiển tab mới.' },
          { term: 'Download tệp tin', detail: 'Khởi tạo `const dlPromise = page.waitForEvent("download")` trước khi click, rồi dùng `await download.saveAs(path)` hoặc kiểm tra `download.suggestedFilename()`.' },
          { term: 'Upload tệp tin với setInputFiles()', detail: 'Truyền đường dẫn file hoặc tạo thẳng file ảo từ bộ nhớ `Buffer.from(...)` vào `input[type="file"]` cực sạch mà không cần lưu file rác trong repo.' },
        ],
        codeWalkthrough: {
          caption: 'Trọn bộ 4 mẫu chuẩn xử lý Dialog, Upload từ RAM, Download và Tab mới trên Sandbox:',
          code: `test('Xử lý chuẩn xác Dialog, Upload, Download và Popup', async ({ page }) => {
  await page.goto('/');

  // 1. Confirm Dialog: Đăng ký page.once TRƯỚC khi bấm nút Delete Account
  page.once('dialog', async (dialog) => {
    expect(dialog.message()).toContain('delete account');
    await dialog.accept();
  });
  await page.getByRole('button', { name: 'Delete Account (Confirm)' }).click();
  await expect(page.getByRole('status')).toHaveText('Account deleted');

  // 2. Upload file ảo ngay từ bộ nhớ RAM (không cần file thật trên ổ cứng)
  await page.getByLabel('Attachment').setInputFiles({
    name: 'cv-qa.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.from('PDF dummy content'),
  });
  await expect(page.getByTestId('upload-name')).toHaveText('Uploaded: cv-qa.pdf');

  // 3. Download & 4. Popup: Khởi tạo Promise chờ sự kiện TRƯỚC cú click (không có await ở dòng tạo Promise!)
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Download Report' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('sample-report.txt');
});`,
        },
        antiPatterns: [
          {
            bad: 'Viết tuần tự: `await link.click(); const popup = await page.waitForEvent("popup");`',
            good: 'Khởi tạo promise trước (không `await` ngay): `const popupPromise = page.waitForEvent("popup"); await link.click(); const popup = await popupPromise;`',
            reason: 'Nếu sự kiện `popup` bắn ra ngay trong lúc `click()` đang thực thi thì dòng `waitForEvent` phía dưới không bao giờ bắt kịp nữa!',
          },
          {
            bad: 'Dùng `page.on("dialog", ...)` lặp lại nhiều lần trong cùng 1 bài test mà không gỡ ra.',
            good: 'Dùng `page.once("dialog", ...)` cho từng lần dự kiến hộp thoại xuất hiện.',
            reason: 'Hai listener `page.on("dialog")` cùng gọi `accept()` trên 1 hộp thoại sẽ làm văng lỗi "Cannot accept dialog which is already handled"!',
          },
        ],
        interviewQA: [
          {
            q: 'Điều gì xảy ra nếu nút Xóa bật lên hộp thoại window.confirm() mà trong bài test Playwright bạn không viết dòng xử lý dialog nào?',
            a: 'Mặc định Playwright sẽ tự động `dismiss` (tương đương bấm nút Cancel) các hộp thoại JavaScript để trình duyệt không bị treo cứng, nên thao tác Xóa sẽ bị hủy âm thầm. Để bấm OK và kiểm tra nội dung thông báo, em đăng ký `page.once("dialog", d => d.accept())` ngay trước câu lệnh click nút Xóa.',
          },
        ],
      },
      myReport: null,
    },

    {
      id: 'C12',
      stageId: 'stage-2',
      level: 'junior',
      title: 'Xử lý iframe (frameLocator) & Open Shadow DOM',
      status: 'not_started',
      keywords: ['page.frameLocator()', 'Nested Frames', 'Open Shadow DOM', 'Hidden iframe (1.64)'],
      oneLiner: 'Vượt qua hai "bức tường ngăn cách DOM" hay gặp nhất ở cổng thanh toán thẻ ngân hàng và thư viện Web Components.',
      deepTheory: {
        analogy:
          '`<iframe>` giống như một "màn hình TV riêng biệt" treo trên tường (tài liệu HTML hoàn toàn độc lập của bên cổng thanh toán Stripe/VNPay, nên bạn phải cầm đúng chiếc điều khiển `frameLocator` mới bấm được nút bên trong TV đó). Còn **Open Shadow DOM** thì giống như "tủ kính trong suốt" — mắt thần Locator của Playwright tự động nhìn xuyên qua luôn mà chẳng cần mở khóa gì cả!',
        whyItMatters: [
          'Hầu hết các trang thương mại điện tử đều nhúng ô nhập thẻ tín dụng hoặc trình soạn thảo văn bản bên trong `<iframe>`.',
          'Nhiều người chuyển từ Selenium sang mất rất nhiều code gọi `.shadowRoot` rườm rà trong khi Playwright đã hỗ trợ xuyên tự động.',
        ],
        coreMechanics: [
          { term: 'page.frameLocator(selector)', detail: 'Đi vào bên trong `<iframe>` với đầy đủ cơ chế Auto-waiting và hỗ trợ re-render nếu iframe tải lại.' },
          { term: 'Iframe lồng nhau & Hidden iframe (1.64)', detail: 'Nối tiếp `.frameLocator("#outer").frameLocator("#inner")`. Từ Playwright 1.64, nếu bản thân thẻ `<iframe>` bị ẩn thì mọi phần tử bên trong cũng được coi là `hidden`.' },
          { term: 'Tự động xuyên Open Shadow DOM', detail: 'Mọi semantic locator (`getByRole`, `getByText`) và CSS selector của Playwright mặc định xuyên thẳng qua Open Shadow DOM!' },
          { term: 'Ngoại lệ duy nhất: XPath', detail: 'Chỉ có `xpath=...` là KHÔNG xuyên qua được Shadow DOM (thêm 1 lý do lớn để tránh XPath).' },
        ],
        codeWalkthrough: {
          caption: 'Điền thẻ thanh toán trong iframe và kiểm tra chữ trong Shadow DOM ngay trên Sandbox:',
          code: `test('Thao tác mượt với cả iframe lẫn Open Shadow DOM', async ({ page }) => {
  await page.goto('/');

  // 1. Vào trong iframe thanh toán bằng frameLocator rồi dùng getByLabel/getByRole như bình thường
  const payFrame = page.frameLocator('#payment-frame');
  await payFrame.getByLabel('Card last 4').fill('4242');
  await payFrame.getByRole('button', { name: 'Pay' }).click();
  await expect(payFrame.locator('#msg')).toHaveText('Paid 4242');

  // 2. Open Shadow DOM: getByText tự động nhìn xuyên vào bên trong #shadow-host!
  await expect(page.getByText('PW-SHADOW-OK')).toBeVisible();
});`,
        },
        antiPatterns: [
          {
            bad: 'Dùng `const frame = page.frame({ name: "pay" })` ngay lập tức khi iframe có thể tải chậm hoặc bị mount lại.',
            good: 'Ưu tiên dùng `page.frameLocator("#payment-frame")` cho hầu hết kịch bản UI.',
            reason: '`page.frame()` trả về `null` ngay nếu tại tích tắc đó iframe chưa gắn kịp, còn `frameLocator` là lazy object tự động chờ iframe sẵn sàng.',
          },
          {
            bad: 'Dùng XPath `page.locator("//div[@id=\'shadow-host\']//strong")` để tìm phần tử trong Shadow DOM.',
            good: 'Dùng `getByRole`, `getByText` hoặc CSS selector.',
            reason: 'XPath không có khả năng đi xuyên qua ranh giới Shadow Root nên sẽ luôn báo không tìm thấy.',
          },
        ],
        interviewQA: [
          {
            q: 'Playwright xử lý phần tử nằm trong iframe và phần tử nằm trong Open Shadow DOM khác nhau như thế nào?',
            a: 'Với `<iframe>`, vì nó là một document độc lập nên phải định tuyến qua `page.frameLocator(selector)` rồi mới gọi locator con bên trong. Còn với `Open Shadow DOM`, các semantic locators (`getByRole`, `getByText`) và CSS engine của Playwright tự động xuyên qua (pierce) mặc định như phần tử thông thường — ngoại trừ XPath là không xuyên qua được.',
          },
        ],
      },
      myReport: null,
    },

    {
      id: 'C13',
      stageId: 'stage-2',
      level: 'middle',
      title: 'Bản chất Locator (Lazy) vs ElementHandle (page.$)',
      status: 'not_started',
      keywords: ['Lazy Re-evaluation', 'Locator', 'ElementHandle', 'page.$()', 'StaleElementReferenceException'],
      oneLiner: 'Hiểu cơ chế "lưu công thức tìm kiếm thay vì giữ địa chỉ vùng nhớ" giúp Playwright miễn nhiễm với căn bệnh Stale Element kinh niên.',
      deepTheory: {
        analogy:
          '`ElementHandle` (`await page.$("#btn")`) giống như chụp ảnh vị trí chiếc ghế nhựa số 3 lúc 8h sáng — tới 8h01 nhân viên dọn vệ sinh nhấc ghế cũ thay ghế mới vào đúng chỗ đó là bạn vồ hụt ngay! Còn `Locator` (`page.getByRole("button")`) chỉ lưu tờ giấy ghi "Chiếc ghế đang đặt trước quầy" — mỗi lần bạn ngồi hay nhìn, nó đều tìm đúng chiếc ghế đang tồn tại ở thời điểm mới nhất!',
        whyItMatters: [
          'Các framework hiện đại như React, Vue, Angular liên tục hủy và tạo mới node DOM mỗi khi state thay đổi.',
          'Giải thích cực sâu câu hỏi phỏng vấn: "Tại sao Playwright ít bị Stale Element hơn hẳn Selenium?".',
        ],
        coreMechanics: [
          { term: 'Locator là Lazy & Stateless', detail: 'Dòng `const btn = page.getByRole("button")` tốn 0ms và chưa hề gửi lệnh nào sang trình duyệt; nó chỉ lưu mô tả cách tìm.' },
          { term: 'Re-query mỗi lần Action / Assert', detail: 'Mỗi khi gọi `await btn.click()` hay `await expect(btn).toHaveText(...)`, Playwright đều tra cứu lại DOM tươi mới nhất.' },
          { term: 'ElementHandle (page.$ / page.$$) đã lỗi thời', detail: 'Trỏ cứng vào địa chỉ node DOM trong bộ nhớ tại lúc gọi. Nếu React render lại danh sách, con trỏ này lập tức hóa "rác" (detached from DOM).' },
        ],
        codeWalkthrough: {
          caption: 'Locator tự động cập nhật mượt mà dù danh sách công việc render lại toàn bộ thẻ <li>:',
          code: `test('Locator luôn trỏ đúng node mới nhất sau mỗi đợt DOM re-render', async ({ page }) => {
  await page.goto('/');

  // Chỉ khai báo "công thức tìm" 1 lần duy nhất (không có await!)
  const checkbox = page.getByRole('checkbox', { name: 'Done: Fixture task' });

  // Trên Sandbox, mỗi lần tick là hàm saveAndRenderTasks() xóa sạch innerHTML và vẽ lại node mới!
  await checkbox.check();
  await expect(checkbox).toBeChecked();

  // Bỏ chọn lại trên cùng biến checkbox vẫn chạy ngon lành không hề bị Stale Element!
  await checkbox.uncheck();
  await expect(checkbox).not.toBeChecked();
});`,
        },
        antiPatterns: [
          {
            bad: 'Viết theo thói quen cũ: `const el = await page.$("#submit"); await el?.click();`',
            good: 'Luôn dùng `const el = page.getByRole("button", { name: "Submit" }); await el.click();`',
            reason: '`page.$` không có Auto-waiting (nếu nút xuất hiện trễ 50ms là trả về `null` ngay) và dễ chết cứng khi DOM cập nhật.',
          },
          {
            bad: 'Thêm `await` vô nghĩa khi khai báo Locator: `const btn = await page.getByRole("button");`',
            good: 'Khai báo đồng bộ: `const btn = page.getByRole("button");` (chỉ `await` khi gọi `.click()`, `expect(...)`).',
            reason: '`getByRole` trả về đối tượng `Locator` đồng bộ chứ không phải `Promise`.',
          },
        ],
        interviewQA: [
          {
            q: 'Vì sao kiến trúc Locator của Playwright giải quyết triệt để lỗi StaleElementReferenceException thường gặp trong Selenium?',
            a: 'Trong Selenium cũ, `WebElement` (tương tự `ElementHandle` `page.$`) giữ tham chiếu trực tiếp tới node DOM tại thời điểm tìm thấy, nên khi React/Vue re-render thay node mới thì tham chiếu cũ bị hỏng. Ngược lại, `Locator` của Playwright hoạt động theo cơ chế lazy evaluation — chỉ lưu công thức truy vấn và tự động tìm lại phần tử mới nhất trên DOM ngay tại thời điểm thực thi mỗi action hoặc assertion.',
          },
        ],
      },
      myReport: null,
    },

    // ===================== CHẶNG 3 =====================
    {
      id: 'C14',
      stageId: 'stage-3',
      level: 'junior',
      title: 'Page Object Model (POM) chuẩn & Những cái bẫy cần tránh',
      status: 'not_started',
      keywords: ['Page Object Model', 'Encapsulation', 'Maintainability', 'Assertions in Specs', 'useDefineForClassFields'],
      oneLiner: 'Gom toàn bộ Locator và thao tác của mỗi màn hình vào một lớp đại diện duy nhất — giao diện đổi 1 chỗ thì chỉ sửa đúng 1 file.',
      deepTheory: {
        analogy:
          'Nếu 100 bài test đều viết trần `page.getByLabel("Email").fill(...)`, thì ngày mai nhãn đổi thành `"Work Email"` bạn phải mở sửa cả 100 file! **Page Object Model (POM)** giống như bảng điều khiển trung tâm `LoginPage`: cả 100 bài test chỉ gọi `await loginPage.login(user, pass)`, đổi nhãn thì chỉ sửa đúng 1 dòng bên trong `LoginPage` là cả 100 bài chạy xanh trở lại!',
        whyItMatters: [
          '100% các bài phỏng vấn và bài test đầu vào vị trí Junior/Middle Automation đều yêu cầu tổ chức code theo mô hình POM.',
          'Biết nguyên tắc "Giữ `expect` nghiệp vụ ở ngoài file `.spec.ts`" giúp code của bạn sáng sủa như Senior thiết kế.',
        ],
        coreMechanics: [
          { term: '1. Thuộc tính readonly Locators', detail: 'Khai báo các `readonly` Locator của màn hình và gán rõ ràng bên trong `constructor(readonly page: Page)`.' },
          { term: '2. Phương thức Hành động (Action Methods)', detail: 'Đóng gói chuỗi thao tác lặp lại mang tên nghiệp vụ dễ hiểu như `addTask(title)`, `signIn(email, password)`.' },
          { term: '3. Giữ Business Assertions ở file .spec.ts', detail: 'POM cung cấp Locator hoặc dữ liệu để file `.spec.ts` gọi `await expect(...).toHaveText(...)` — nhìn vào spec thấy rõ ngay bài test đang kiểm chứng kỳ vọng gì.' },
          { term: '4. Lưu ý TypeScript 1.65 (useDefineForClassFields)', detail: 'Luôn gán `this.emailInput = page.getByLabel(...)` bên trong `constructor`, tránh gán trực tiếp trên dòng khai báo class field trước khi `this.page` kịp khởi tạo.' },
        ],
        codeWalkthrough: {
          caption: 'Mẫu class Page Object gọn, sạch và tách biệt rõ trách nhiệm với file Spec:',
          code: `// pages/login.page.ts
import { type Locator, type Page } from '@playwright/test';

export class LoginPage {
  readonly page: Page;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly signInButton: Locator;
  readonly sessionBadge: Locator;

  constructor(page: Page) {
    this.page = page;
    this.emailInput = page.getByLabel('Email');
    this.passwordInput = page.getByLabel('Password');
    this.signInButton = page.getByRole('button', { name: 'Sign in' });
    this.sessionBadge = page.getByTestId('session-badge');
  }

  async signIn(email: string, pass: string) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(pass);
    await this.signInButton.click();
  }
}

// tests/login.spec.ts -> Đọc thoáng mắt, rõ ràng 3 bước Arrange - Act - Assert!
// const loginPage = new LoginPage(page);
// await page.goto('/');
// await loginPage.signIn('admin@autobase.local', 'Admin@123');
// await expect(loginPage.sessionBadge).toContainText('admin');`,
        },
        antiPatterns: [
          {
            bad: 'Tạo "God Page Object" dài 2.000 dòng ôm đồm cả Header, Sidebar, Footer và mọi popup vào chung 1 class duy nhất.',
            good: 'Chia nhỏ theo từng trang hoặc Component tái sử dụng (`HeaderComponent`, `LoginPage`, `PlansTableComponent`).',
            reason: 'Class quá khổng lồ gây xung đột Git liên tục khi nhiều thành viên trong nhóm cùng sửa một file.',
          },
          {
            bad: 'Giấu hết `expect` vào hàm mơ hồ `await loginPage.doLoginAndVerifySuccess()` bên trong POM.',
            good: 'Để POM thực hiện `signIn()`, còn file `.spec.ts` viết tường minh `await expect(loginPage.sessionBadge)...`.',
            reason: 'Khi cùng hàm `signIn()` cần dùng cho cả kịch bản đăng nhập thành công lẫn sai mật khẩu, việc nhét cứng assert thành công vào POM làm mất khả năng tái sử dụng.',
          },
        ],
        interviewQA: [
          {
            q: 'Page Object Model giải quyết vấn đề gì, và tại sao nhiều team khuyên không nên nhét các câu lệnh expect kiểm chứng nghiệp vụ vào sâu trong POM?',
            a: 'POM tách biệt lớp định vị giao diện (Locators & UI actions) khỏi kịch bản kiểm thử, giúp giảm trùng lặp code và khi UI thay đổi chỉ cần cập nhật tại một nơi. Việc giữ các câu lệnh `expect` nghiệp vụ ở ngoài file `.spec.ts` giúp đọc file test hiểu ngay tiêu chí pass/fail mà không phải nhảy qua nhiều tầng file, đồng thời giúp các hàm action trong POM tái sử dụng linh hoạt cho cả happy cases và negative cases.',
          },
        ],
      },
      myReport: null,
    },

    {
      id: 'C15',
      stageId: 'stage-3',
      level: 'junior',
      title: 'Custom Fixtures (test.extend) vs beforeEach / beforeAll',
      status: 'not_started',
      keywords: ['test.extend()', 'await use()', 'Dependency Injection', 'On-demand Setup', 'Automatic Teardown'],
      oneLiner: 'Tinh hoa thiết kế của Playwright: cấp đúng công cụ bài test cần và tự động thu dọn hiện trường sạch bóng ngay cả khi bài test bị sập giữa chừng.',
      deepTheory: {
        analogy:
          '`beforeEach` giống như bàn tiệc buffet bày sẵn cả 10 món cho mọi vị khách — dù khách chỉ vào uống đúng 1 cốc nước cũng phải chờ đầu bếp nấu xong cả 10 món! Còn **Custom Fixture (`test.extend`)** là dịch vụ "gọi món nào mang đúng món đó kèm tự dọn bát đĩa": bài test nào ghi `{ sandboxPage }` mới khởi tạo `sandboxPage`, chạy xong tự động dọn dẹp ở dòng sau `await use()`!',
        whyItMatters: [
          'Giúp bỏ hẳn việc lặp đi lặp lại `let loginPage: LoginPage; test.beforeEach(...)` ở đầu hàng chục file spec.',
          'Đảm bảo bước dọn dẹp dữ liệu rác (Teardown) luôn luôn chạy dù bài test bị fail ở bất kỳ dòng nào.',
        ],
        coreMechanics: [
          { term: 'test.extend<MyFixtures>({ ... })', detail: 'Mở rộng đối tượng `test` gốc của Playwright với các tài nguyên tùy chỉnh có kiểu TypeScript đầy đủ.' },
          { term: 'Ranh giới vàng: await use(value)', detail: 'Mọi code TRƯỚC `await use(val)` là bước Setup; `val` được bơm vào bài test; mọi code SAU `await use(val)` là Teardown chạy tự động sau khi bài test kết thúc.' },
          { term: 'On-demand & Composable', detail: 'Fixture chỉ chạy khi bài test khai báo dùng nó trong tham số, và fixture này có thể nhận fixture khác làm đầu vào.' },
          { term: 'Cú pháp rỗng chuẩn: async ({}, use)', detail: 'Khi fixture không phụ thuộc fixture nào khác, Playwright bắt buộc viết dấu ngoặc nhọn `async ({}, use) =>` để parser nhận diện đúng.' },
        ],
        codeWalkthrough: {
          caption: 'Đóng gói cả tạo dữ liệu tạm qua API và tự động xóa sạch sau khi test xong bằng 1 Fixture:',
          code: `import { test as base, expect } from '@playwright/test';
import { SandboxPage } from '../pages/sandbox.page.js';

type MyFixtures = {
  sandboxPage: SandboxPage;
  tempTaskTitle: string;
};

export const test = base.extend<MyFixtures>({
  sandboxPage: async ({ page }, use) => {
    const sp = new SandboxPage(page);
    await sp.goto();
    await use(sp); // Bơm sp vào bài test
  },

  tempTaskTitle: async ({ request }, use) => {
    // [SETUP] Tạo task tạm qua API trước khi bài test chạy
    const res = await request.post('/api/tasks', { data: { title: 'Task tự hủy' } });
    const created = await res.json();

    await use(created.title); // Bài test chạy tại đây!

    // [TEARDOWN] Dù bài test pass hay fail, dòng này vẫn chạy để xóa sạch dữ liệu!
    await request.delete(\`/api/tasks/\${created.id}\`);
  },
});`,
        },
        antiPatterns: [
          {
            bad: 'Dùng `beforeAll` tạo 1 bản ghi dữ liệu duy nhất rồi cho 5 bài test cùng nhảy vào sửa/xóa bản ghi đó.',
            good: 'Dùng test-scoped Fixture tạo dữ liệu tươi mới riêng cho từng bài test.',
            reason: '`beforeAll` chia sẻ chung dữ liệu khiến bài test số 2 xóa mất bản ghi làm bài test số 3 báo lỗi oan (vi phạm Test Isolation).',
          },
          {
            bad: 'Viết tham số đầu là dấu gạch dưới `async (_, use) => ...` trong `test.extend`.',
            good: 'Luôn dùng destructuring `async ({}, use) => ...`.',
            reason: 'Playwright phân tích cú pháp hàm fixture bằng dấu `{}` ở tham số đầu tiên — viết `_` sẽ bị báo lỗi runtime ngay!',
          },
        ],
        interviewQA: [
          {
            q: 'Tại sao Playwright khuyên dùng Custom Fixtures (test.extend) thay cho cặp beforeEach / afterEach truyền thống?',
            a: 'Vì 3 ưu điểm lớn: (1) Đóng gói cả Setup và Teardown vào chung một hàm duy nhất qua `await use()`, không cần khai báo biến `let` bên ngoài dễ quên dọn dẹp; (2) Khởi tạo theo nhu cầu (On-demand) — bài test nào khai báo nhận fixture đó thì mới chạy, không lãng phí như `beforeEach`; (3) Tái sử dụng xuyên suốt nhiều file test và có thể lắp ghép nhiều tầng fixture với nhau.',
          },
        ],
      },
      myReport: null,
    },

    {
      id: 'C16',
      stageId: 'stage-3',
      level: 'junior',
      title: 'Quản lý Xác thực với storageState & Đa phân quyền (RBAC)',
      status: 'not_started',
      keywords: ['storageState', 'Setup Project', 'dependencies', '.auth/admin.json', 'API Login', '.gitignore'],
      oneLiner: 'Đăng nhập đúng 1 lần duy nhất ở đầu buổi chạy rồi phát "thẻ ra vào hợp lệ" cho cả 500 bài test phía sau dùng ngay lập tức.',
      deepTheory: {
        analogy:
          'Nếu tòa nhà có 500 phòng cần kiểm tra mà vào phòng nào bảo vệ cũng bắt bạn đứng gõ lại Email + Mật khẩu + OTP mất 5 giây, bạn sẽ mất trắng 40 phút chỉ để đứng ngoài cửa! **`storageState`** giống như việc bạn làm thủ tục ở quầy lễ tân đúng 1 lần (`auth.setup.ts`), in ra thẻ từ (`.auth/user.json`), rồi cả 500 bài test sau chỉ việc quẹt thẻ đi thẳng vào trong trong 0.01 giây!',
        whyItMatters: [
          'Tăng tốc bộ test thực tế lên gấp 3–5 lần và tránh bị hệ thống chặn Captcha / Rate-limit do đăng nhập lặp lại quá nhiều.',
          'Câu hỏi "Em xử lý đăng nhập cho hàng trăm bài test trong Playwright như thế nào?" gần như chắc chắn được hỏi ở mọi cuộc phỏng vấn.',
        ],
        coreMechanics: [
          { term: 'storageState lưu những gì?', detail: 'Xuất toàn bộ `cookies` và `localStorage` (và IndexedDB nếu bật tùy chọn) của phiên đã đăng nhập ra một file JSON.' },
          { term: 'Setup Project & dependencies: ["setup"]', detail: 'Trong `playwright.config.ts`, khai báo project `setup` chạy file `auth.setup.ts` trước tiên; các project trình duyệt khai báo `dependencies: ["setup"]` và nạp `storageState`.' },
          { term: 'Đăng nhập siêu tốc qua API', detail: 'Thay vì mở UI gõ form ở bước setup, gọi thẳng `await request.post("/api/login")` rồi `await request.storageState({ path })` còn nhanh và bền hơn nữa!' },
          { term: 'Đa vai trò (Admin / Member) & Test màn Login', detail: 'Lưu riêng `.auth/admin.json` và `.auth/member.json`. Riêng file test chức năng màn hình Login thì đặt `test.use({ storageState: { cookies: [], origins: [] } })` để chạy ở trạng thái chưa đăng nhập!' },
        ],
        codeWalkthrough: {
          caption: 'Đăng nhập qua API lấy storageState và nạp vào phiên kiểm thử phân quyền Admin:',
          code: `test('Đăng nhập nhanh qua API và tái sử dụng storageState', async ({ playwright, browser }) => {
  // 1. Gọi API Login một lần lấy phiên Admin (nhận Set-Cookie session_token)
  const authApi = await playwright.request.newContext({ baseURL: 'http://127.0.0.1:4173' });
  const loginRes = await authApi.post('/api/login', {
    data: { email: 'admin@autobase.local', password: 'Admin@123' },
  });
  expect(loginRes.status()).toBe(200);

  // 2. Trích xuất trạng thái phiên (hoặc lưu ra file 'playwright/.auth/admin.json')
  const adminState = await authApi.storageState();
  await authApi.dispose();

  // 3. Mở BrowserContext mới đã nạp sẵn thẻ từ Admin -> gọi API quản trị được ngay!
  const adminContext = await browser.newContext({ storageState: adminState });
  const adminUsersRes = await adminContext.request.get('http://127.0.0.1:4173/api/admin/users');
  expect(adminUsersRes.status()).toBe(200);

  await adminContext.close();
});`,
        },
        antiPatterns: [
          {
            bad: 'Quên đưa thư mục `playwright/.auth/` vào `.gitignore` và push cả file JSON chứa token thật lên GitHub.',
            good: 'Luôn thêm `playwright/.auth/` vào `.gitignore` ngay từ ngày đầu khởi tạo repo.',
            reason: 'File `storageState` chứa nguyên vẹn session cookie / JWT sống — lộ file này tương đương lộ tài khoản hệ thống!',
          },
          {
            bad: 'Gắn `storageState` đã đăng nhập cho tất cả project mà quên tách riêng nhóm test trang `/login`.',
            good: 'Reset `test.use({ storageState: { cookies: [], origins: [] } })` trong file `login.spec.ts`.',
            reason: 'Nếu đã có cookie đăng nhập sẵn, vừa mở `/login` ứng dụng sẽ tự đá chuyển hướng về `/dashboard` làm không thấy ô nhập mật khẩu đâu!',
          },
        ],
        interviewQA: [
          {
            q: 'Làm thế nào để tối ưu bước đăng nhập cho bộ 300 bài E2E có 2 quyền Admin và Member, đồng thời vẫn test được riêng chính màn hình Login?',
            a: 'Em cấu hình một `setup` project chạy trước (qua `dependencies: ["setup"]`) để đăng nhập và lưu ra 2 file `playwright/.auth/admin.json` và `member.json` (đã chặn trong `.gitignore`). Các bài test nghiệp vụ nạp sẵn `storageState` tương ứng theo project hoặc `test.use` nên không phải đăng nhập lại. Riêng bộ test kiểm tra chính form Login, em ghi đè `storageState: { cookies: [], origins: [] }` để chạy trên phiên sạch chưa xác thực.',
          },
        ],
      },
      myReport: null,
    },

    {
      id: 'C17',
      stageId: 'stage-3',
      level: 'middle',
      title: '4 Chiến lược Seed Data & LIFO Teardown',
      status: 'not_started',
      keywords: ['API Seeding', 'page.addInitScript', 'localStorage Seed', 'LIFO Teardown', 'Data Independence'],
      oneLiner: 'Chuẩn bị dữ liệu đầu vào trong chớp mắt bằng đường tắt API/Script thay vì hì hục bấm qua 10 màn hình UI phụ.',
      deepTheory: {
        analogy:
          'Khi bạn muốn kiểm tra chức năng "Đánh dấu hoàn thành công việc", việc mở giao diện gõ tạo mới công việc chỉ là bước chuẩn bị đạo cụ. Bơm thẳng đạo cụ vào `localStorage` hoặc gọi `POST /api/tasks` tốn 15 mili-giây thay vì 2 giây bấm UI — vừa nhanh gấp trăm lần vừa không sợ form Tạo bị lỗi làm chết oan luôn bài test Hoàn thành!',
        whyItMatters: [
          'Tách biệt điểm gãy: bài test tính năng B chỉ nên đỏ khi chính tính năng B hỏng, không nên đỏ lây vì màn hình A dùng để tạo dữ liệu bị đổi giao diện.',
          'Thứ tự dọn dẹp **LIFO (Vào sau - Ra trước)** đảm bảo không bao giờ văng lỗi khóa ngoại (`Foreign Key Constraint`) khi xóa dữ liệu trên môi trường Staging.',
        ],
        coreMechanics: [
          { term: '1. UI Seeding (Chậm nhất)', detail: 'Chỉ dùng cho duy nhất bài test có mục tiêu kiểm chứng chính giao diện Tạo mới đó.' },
          { term: '2. Client Storage Seeding (addInitScript)', detail: 'Tiêm dữ liệu thẳng vào `localStorage` trước khi script trang web khởi chạy — cực tiện cho trạng thái giỏ hàng/cài đặt phía client.' },
          { term: '3. Backend API Seeding (Chuẩn thực chiến nhất)', detail: 'Gọi REST/GraphQL API tạo sẵn User/Order/Product thật trong DB trước khi mở trang kiểm tra UI.' },
          { term: '4. LIFO Teardown (Last-In, First-Out)', detail: 'Tạo theo thứ tự `Shop -> Product -> Order` thì lúc dọn dẹp phải đẩy vào ngăn xếp (stack) để xóa ngược `Order -> Product -> Shop`.' },
        ],
        codeWalkthrough: {
          caption: 'Bơm sẵn 2 công việc vào trình duyệt trước khi mở trang và dọn dẹp theo ngăn xếp LIFO:',
          code: `test('Bơm dữ liệu tức thì bằng addInitScript và ngăn xếp dọn dẹp LIFO', async ({ page, request }) => {
  const cleanups: Array<() => Promise<unknown>> = [];

  // Tạo dữ liệu trên API và đăng ký hàm dọn vào mảng
  const res = await request.post('/api/tasks', { data: { title: 'Seeded via API' } });
  const task = await res.json();
  cleanups.push(() => request.delete(\`/api/tasks/\${task.id}\`));

  // Bơm sẵn trạng thái localStorage phía trình duyệt trước khi trang tải
  await page.addInitScript((items) => {
    window.localStorage.setItem('autobase_tasks', JSON.stringify(items));
  }, [{ title: task.title, done: false }]);

  await page.goto('/');
  await expect(page.getByRole('checkbox', { name: \`Done: \${task.title}\` })).toBeVisible();

  // Dọn dẹp ngược thứ tự LIFO (cái tạo sau cùng được pop() ra xóa trước!)
  while (cleanups.length) {
    const fn = cleanups.pop()!;
    await fn();
  }
});`,
        },
        antiPatterns: [
          {
            bad: 'Bài test "Hủy đơn hàng" nhưng lại viết 30 dòng bấm UI từ tìm sản phẩm -> thêm giỏ -> điền địa chỉ -> đặt hàng rồi mới bấm Hủy.',
            good: 'Gọi 1 lệnh API `POST /api/orders` tạo sẵn đơn hàng trong 50ms, sau đó mở thẳng trang chi tiết đơn hàng đó để test nút Hủy.',
            reason: 'Rút ngắn 90% thời gian chạy và cô lập chính xác phạm vi bài test.',
          },
          {
            bad: 'Xóa dữ liệu cha (User/Category) trước khi xóa dữ liệu con (Orders/Products).',
            good: 'Quản lý danh sách callback cleanup theo cấu trúc LIFO (`reverse` / `pop`).',
            reason: 'Database có ràng buộc khóa ngoại sẽ từ chối xóa bản ghi cha nếu bản ghi con vẫn còn tồn tại.',
          },
        ],
        interviewQA: [
          {
            q: 'Trong bài test E2E kiểm tra chức năng "Đổi trả đơn hàng", bạn chuẩn bị đơn hàng đầu vào bằng cách nào và dọn dữ liệu ra sao?',
            a: 'Em dùng chiến lược API Seeding: gọi trực tiếp các API tạo sản phẩm và đơn hàng ở trạng thái Đã giao trước trong Fixture, sau đó chỉ mở UI đúng màn hình Đổi trả để kiểm chứng. Toàn bộ ID tài nguyên vừa tạo được đẩy vào một mảng teardown chạy theo thứ tự ngược LIFO (xóa yêu cầu đổi trả -> xóa đơn hàng -> xóa sản phẩm) sau `await use()` để giữ môi trường sạch mà không vướng lỗi khóa ngoại.',
          },
        ],
      },
      myReport: null,
    },

    {
      id: 'C18',
      stageId: 'stage-3',
      level: 'middle',
      title: 'Kiến trúc 3 tầng Fixture (testData -> api -> authedPage)',
      status: 'not_started',
      keywords: ['3-Layer Fixtures', 'Unique Test Data', 'APIRequestContext', 'ctx.dispose()', 'Worker Isolation'],
      oneLiner: 'Mô hình lắp ghép 3 khối Lego chuẩn mực giúp mọi bài test chạy song song 10 luồng cùng lúc vẫn không bao giờ giẫm chân lên dữ liệu của nhau.',
      deepTheory: {
        analogy:
          'Hãy tưởng tượng dây chuyền 3 trạm tự động: Trạm 1 (`testData`) cấp mã số định danh riêng không trùng ai; Trạm 2 (`apiClient`) cầm mã đó gọi hậu trường chuẩn bị sẵn dữ liệu rồi tự cúp máy (`dispose()`) cuối giờ; Trạm 3 (`authedPage`) mở sẵn đúng màn hình đã đăng nhập. Người viết file `.spec.ts` chỉ việc nhận thành phẩm cuối cùng cực kỳ nhàn nhã!',
        whyItMatters: [
          'Giải quyết triệt để bệnh "chạy 1 worker thì xanh, tăng lên 6 workers song song là đỏ loạn xạ do trùng tên/trùng email".',
          'Quên `await ctx.dispose()` trên `request.newContext()` là lỗi rò rỉ tài nguyên rất hay bị hỏi ở vòng review code Middle SDET.',
        ],
        coreMechanics: [
          { term: 'Tầng 1 — testData Fixture', detail: 'Sinh dữ liệu động kèm hậu tố duy nhất cho mỗi bài test (`crypto.randomUUID().slice(0, 8)` hoặc `@faker-js/faker`).' },
          { term: 'Tầng 2 — apiClient Fixture', detail: 'Khởi tạo `playwright.request.newContext({ baseURL, extraHTTPHeaders })` và BẮT BUỘC gọi `await ctx.dispose()` sau `await use(ctx)`.' },
          { term: 'Tầng 3 — Domain Page / authedPage Fixture', detail: 'Kết hợp `page` đã nạp `storageState` cùng class POM để giao thẳng đối tượng sẵn sàng thao tác cho bài test.' },
        ],
        codeWalkthrough: {
          caption: 'Kết nối mượt mà 3 tầng Fixture không lo đụng độ dữ liệu khi chạy đa luồng:',
          code: `import crypto from 'node:crypto';
import { test as base, expect, type APIRequestContext } from '@playwright/test';
import { SandboxPage } from '../pages/sandbox.page.js';

export const test = base.extend<{
  uniqueTaskName: string;
  apiClient: APIRequestContext;
  readyPage: SandboxPage;
}>({
  // Tầng 1: Dữ liệu độc nhất mỗi lần chạy
  uniqueTaskName: async ({}, use) => {
    await use(\`Task-\${crypto.randomUUID().slice(0, 8)}\`);
  },
  // Tầng 2: Kết nối API có dọn dẹp socket chuẩn
  apiClient: async ({ playwright, baseURL }, use) => {
    const ctx = await playwright.request.newContext({ baseURL });
    await use(ctx);
    await ctx.dispose(); // Giải phóng bộ nhớ & kết nối mạng!
  },
  // Tầng 3: Page Object mở sẵn trang
  readyPage: async ({ page }, use) => {
    const sp = new SandboxPage(page);
    await sp.goto();
    await use(sp);
  },
});`,
        },
        antiPatterns: [
          {
            bad: 'Hardcode cứng chuỗi `"user_test@gmail.com"` hay `"Sản phẩm A"` ở nhiều file test chạy song song.',
            good: 'Luôn gắn mã ngẫu nhiên/workerIndex từ tầng `testData` fixture.',
            reason: 'Worker 1 vừa tạo `"Sản phẩm A"`, Worker 2 chạy cùng lúc tạo tiếp sẽ văng lỗi `409 Conflict / Duplicate name`!',
          },
          {
            bad: 'Tạo `await playwright.request.newContext()` mà không gọi `await ctx.dispose()`.',
            good: 'Gói vào Fixture để dòng `await ctx.dispose()` sau `use()` luôn được bảo đảm chạy 100%.',
            reason: 'Rò rỉ file descriptors và giữ kết nối HTTP treo khi chạy bộ regression hàng trăm bài.',
          },
        ],
        interviewQA: [
          {
            q: 'Làm sao thiết kế hệ thống test data và fixtures để khi nâng từ 1 worker lên 8 workers chạy song song, các bài test không bao giờ đụng độ dữ liệu?',
            a: 'Em thiết kế 3 tầng fixture tách biệt: tầng `testData` tự sinh định danh duy nhất (UUID/Faker kèm tiền tố để dễ nhận diện dọn rác); tầng `api` tạo `APIRequestContext` riêng có `dispose()` tự động để seed dữ liệu độc lập cho từng bài test; và tầng `authedPage` cung cấp context giao diện cô lập. Không bài test nào dùng chung bản ghi cố định với bài khác.',
          },
        ],
      },
      myReport: null,
    },

    {
      id: 'C19',
      stageId: 'stage-3',
      level: 'senior',
      title: 'Cấu trúc Enterprise Framework, Tagging & ESLint Rule Guard',
      status: 'not_started',
      keywords: ['Enterprise Governance', 'Tagging (@smoke / @p0)', 'Custom ESLint Rules', 'Pre-commit Hook'],
      oneLiner: 'Biến quy chuẩn code sạch từ "lời nhắc miệng dễ quên" thành "hàng rào tự động báo đỏ ngay khi gõ sai trong VS Code".',
      deepTheory: {
        analogy:
          'Khi 10 người cùng viết vào 1 dự án, nếu chỉ dựa vào tài liệu quy ước Word/Confluence thì sau 2 tháng kiểu gì cũng lọt `waitForTimeout`, quên gắn tag `@p0` hoặc viết XPath trần trong file spec. **ESLint Rule Guard** giống như "cổng từ an ninh ở sân bay": hễ ai mang `waitForTimeout` hoặc import nhầm thư viện gốc là cổng kêu báo động ngay tại máy người đó trước cả khi mở Pull Request!',
        whyItMatters: [
          'Tiết kiệm 70% thời gian review PR cho Tech Lead / Senior QA (không phải đi nhắc lặt vặt từng lỗi cú pháp nữa, tập trung review logic nghiệp vụ).',
          'Hệ thống Tagging chuẩn (`@TC-xxx`, `@smoke`, `@p0..@p3`) là nền tảng để trích xuất báo cáo độ phủ yêu cầu (Traceability) và lọc job CI linh hoạt.',
        ],
        coreMechanics: [
          { term: 'Phân tầng thư mục rõ trách nhiệm', detail: 'Tách bạch `configs/`, `fixtures/`, `pages/` (hoặc tách riêng `locators/` & `pages/`), `helpers/` (hàm thuần không dính `page`), `models/`, `tests/ui/` & `tests/api/`.' },
          { term: 'Chuẩn hóa Metadata & Tagging', detail: 'Sử dụng thuộc tính `{ tag: ["@smoke", "@p0", "@TC-ORD-01"] }` nguyên bản của Playwright để lọc `--grep` chính xác.' },
          { term: 'Custom ESLint Rules (Rule Guard)', detail: 'Chặn tự động: cấm `waitForTimeout`, bắt buộc import `test` từ `base.fixture` thay vì `@playwright/test`, cấm viết locator trần trong `.spec.ts`, bắt buộc có tag mức độ ưu tiên.' },
          { term: 'Pre-commit / Pre-push Gate', detail: 'Chạy `lint-staged` và type-check (`tsc --noEmit`) tự động chặn commit lỗi hoặc còn sót `.only`.' },
        ],
        codeWalkthrough: {
          caption: 'Cấu trúc bài test chuẩn Enterprise có gắn mảng Tag phân loại và dùng Custom Fixture:',
          code: `import { test, expect } from '../fixtures/base.fixture.js';

test.describe('Order Checkout Flow', () => {
  test(
    'Khách hàng nâng cấp gói Pro thành công',
    {
      tag: ['@smoke', '@p0', '@TC-PLAN-002'],
      annotation: [{ type: 'owner', description: 'qa-checkout-squad' }],
    },
    async ({ sandboxPage, page }) => {
      await test.step('Chọn gói Pro từ bảng giá', async () => {
        await page.getByRole('row').filter({ hasText: 'Pro' }).getByRole('button', { name: 'Select' }).click();
      });

      await test.step('Xác nhận gói cước hiển thị đúng', async () => {
        await expect(page.getByTestId('selected-plan')).toHaveText('Selected: Pro');
      });
    },
  );
});`,
        },
        antiPatterns: [
          {
            bad: 'Nhét tiền tố lung tung vào chuỗi tên bài test kiểu `"smoke_p0_test_chon_goi"` mỗi người viết một kiểu.',
            good: 'Dùng thuộc tính cấu trúc `{ tag: ["@smoke", "@p0"] }` kèm quy tắc kiểm tra danh sách tag hợp lệ.',
            reason: 'Đặt tên tự do dễ gõ sai chính tả (`@smooke`) khiến bài test quan trọng bị lọt khỏi phễu chạy `--grep @smoke` trên CI!',
          },
          {
            bad: 'Chỉ review các lỗi như `waitForTimeout` hay quên `await` bằng mắt thường khi duyệt Merge Request.',
            good: 'Bật ESLint (`@typescript-eslint/no-floating-promises` bắt sạch lỗi quên `await`! + rule cấm `waitForTimeout`).',
            reason: 'Rule `no-floating-promises` của TypeScript ESLint bắt lỗi quên `await` chính xác 100% mà mắt người rất dễ nhìn sót.',
          },
        ],
        interviewQA: [
          {
            q: 'Khi team phát triển lên 8–10 QA Automation cùng đóng góp vào 1 repo, bạn làm cách nào để giữ chất lượng code đồng đều và ngăn chặn anti-patterns?',
            a: 'Em không chỉ dựa vào quy ước giấy tờ mà tự động hóa kỷ luật code bằng 3 lớp chốt chặn: (1) TypeScript strict + rule `@typescript-eslint/no-floating-promises` để bắt 100% lỗi quên `await`; (2) Bộ ESLint rules nội bộ chặn `waitForTimeout`, cấm import `@playwright/test` trực tiếp thay vì fixture chung và bắt buộc gắn tag `@p0..@p3`; (3) Chạy tự động trên pre-commit hook và job `Code Check` đầu tiên trên CI.',
          },
        ],
      },
      myReport: null,
    },

    // ===================== CHẶNG 4 (C20 - C21) =====================
    {
      id: 'C20',
      stageId: 'stage-4',
      level: 'junior',
      title: 'Bản chất HTTP Status Codes trong API Testing',
      status: 'not_started',
      keywords: ['200 / 201', '400 Bad Request', '401 Unauthorized', '403 Forbidden', '404 Not Found', '500 Internal Error'],
      oneLiner: 'Đọc vị chính xác tiếng nói của Backend qua từng con số HTTP và nguyên tắc vàng: không bao giờ gộp chung "401 hoặc 403 cho dễ pass".',
      deepTheory: {
        analogy:
          'Hãy ví các mã lỗi khi bạn đi vào khu văn phòng công ty: **`400`** là bạn đưa tờ giấy đăng ký viết sai chính tả/thiếu tên; **`401`** là bạn quên mang thẻ nhân viên nên cổng từ hỏi *"Anh là ai?"*; **`403`** là bạn quẹt thẻ nhân viên hợp lệ rồi nhưng cố mở cửa phòng Tổng Giám Đốc nên cổng báo *"Biết anh là nhân viên rồi, nhưng anh không có quyền vào phòng này!"*; **`404`** là tìm số phòng 9999 không hề tồn tại; còn **`500`** là hệ thống điện tòa nhà bị chập cháy!',
        whyItMatters: [
          'Câu hỏi "Phân biệt `401` và `403`" xuất hiện ở hầu hết các buổi phỏng vấn QA từ Manual tới Automation.',
          'Assert chính xác từng mã lỗi kèm trường `error` trong JSON body giúp lập trình viên Backend biết ngay phải sửa ở tầng Validation, Auth hay Permission.',
        ],
        coreMechanics: [
          { term: '200 OK & 201 Created', detail: '`200` cho truy vấn/cập nhật thành công; `201` chuẩn cho `POST` vừa khởi tạo thành công một bản ghi mới.' },
          { term: '400 Bad Request (Lỗi dữ liệu gửi lên)', detail: 'Thiếu trường bắt buộc, sai kiểu dữ liệu, JSON sai cú pháp.' },
          { term: '401 Unauthorized vs 403 Forbidden', detail: '`401` = Chưa đăng nhập / thiếu token / token hết hạn (Authentication); `403` = Đã đăng nhập hợp lệ nhưng vai trò không đủ quyền truy cập (Authorization / RBAC).' },
          { term: '404 Not Found & 500 Internal Server Error', detail: '`404` = Sai đường dẫn hoặc ID không tồn tại; `500` = Server văng exception chưa xử lý (cần fail test và lưu ngay response body/traceId để báo bug Backend!).' },
        ],
        codeWalkthrough: {
          caption: 'Kiểm chứng chính xác từng mã 400 / 401 / 403 / 404 trên hệ thống API thật của Sandbox:',
          code: `test('Phân biệt rạch ròi 400, 401, 403 và 404 trên API Sandbox', async ({ request }) => {
  // 1. 400 Bad Request: Gửi thiếu trường 'title' bắt buộc
  const res400 = await request.post('/api/tasks', { data: {} });
  expect(res400.status()).toBe(400);
  expect(await res400.json()).toMatchObject({ error: 'VALIDATION_ERROR', field: 'title' });

  // 2. 401 Unauthorized: Gọi hồ sơ cá nhân mà không đính kèm token
  const res401 = await request.get('/api/profile');
  expect(res401.status()).toBe(401);

  // 3. 403 Forbidden: Dùng token của 'member' nhưng cố truy cập API quản trị của 'admin'
  const res403 = await request.get('/api/admin/users', {
    headers: { Authorization: 'Bearer token-member-secret' },
  });
  expect(res403.status()).toBe(403);
  expect(await res403.json()).toMatchObject({ error: 'FORBIDDEN' });

  // 4. 404 Not Found: Tìm công việc ID 9999 không tồn tại
  const res404 = await request.get('/api/tasks/9999');
  expect(res404.status()).toBe(404);
});`,
        },
        antiPatterns: [
          {
            bad: 'Viết assert lỏng lẻo: `expect([400, 401, 403]).toContain(res.status())` hoặc `expect(res.ok()).toBeFalsy()`.',
            good: 'Assert đúng 1 mã duy nhất `expect(res.status()).toBe(403)` CỘNG VỚI mã lỗi cụ thể trong body JSON.',
            reason: 'Nếu API phân quyền bị hỏng văng lỗi `500` hoặc `404` sai đường dẫn, câu lệnh `res.ok() === false` vẫn cho PASS xanh và bỏ lọt lỗ hổng bảo mật!',
          },
          {
            bad: 'Chỉ kiểm tra mỗi `status()` mà không đọc `await res.json()` để kiểm tra nội dung thông báo lỗi.',
            good: 'Kiểm tra cả `status()` lẫn cấu trúc `error` / `field` trong JSON trả về.',
            reason: 'Đảm bảo API báo lỗi đúng trường dữ liệu bị sai chứ không trả thông báo lỗi nhầm lẫn cho Frontend.',
          },
        ],
        interviewQA: [
          {
            q: 'Hãy phân biệt mã HTTP 401 và 403 bằng ví dụ cụ thể. Tại sao khi test trường hợp lỗi không nên chỉ kiểm tra status >= 400?',
            a: '`401 Unauthorized` là lỗi xác thực danh tính (chưa đăng nhập hoặc JWT hết hạn), còn `403 Forbidden` là lỗi phân quyền (đã đăng nhập hợp lệ với quyền Member nhưng gọi API xóa dữ liệu chỉ dành cho Admin). Không được assert `status >= 400` vì nếu Backend bị crash trả về `500 Internal Server Error` hoặc gõ sai URL ra `404`, bài test vẫn báo pass giả tạo và che giấu bug nghiêm trọng.',
          },
        ],
      },
      myReport: null,
    },

    {
      id: 'C21',
      stageId: 'stage-4',
      level: 'junior',
      title: 'Thiết kế API Test chuyên sâu với APIRequestContext',
      status: 'not_started',
      keywords: ['APIRequestContext', 'PUT vs PATCH', 'Idempotency', 'Schema Validation', 'False 200 OK'],
      oneLiner: 'Kiểm thử API chuẩn 3 tầng (Status + Logic dữ liệu + Cấu trúc kiểu) và cảnh giác với những API ngoài vỏ báo 200 OK nhưng bên trong chứa lỗi.',
      deepTheory: {
        analogy:
          'Kiểm tra mỗi mã `200 OK` giống như nhận hộp hàng chuyển phát chỉ nhìn vỏ hộp nguyên vẹn đã ký nhận — mở ra bên trong giao sai màu áo hoặc hộp rỗng không có hàng (**False 200 OK**)! Một bài API Test thực thụ phải mở hộp kiểm tra đủ 3 thứ: **Đúng mã vận đơn (Status) + Đúng món hàng đã đặt (Business Data) + Đúng quy cách đóng gói (JSON Schema / Data Types)**.',
        whyItMatters: [
          'Rất nhiều hệ thống thực tế (đặc biệt cổng thanh toán hoặc microservice cũ) luôn trả HTTP `200`, nhưng bên trong JSON lại ghi `{ code: 1004, success: false, message: "Insufficient balance" }`!',
          'Khái niệm **Idempotency** và phân biệt **`PUT` vs `PATCH`** là câu hỏi tủ ở vòng phỏng vấn API Testing.',
        ],
        coreMechanics: [
          { term: 'PUT vs PATCH', detail: '`PUT` gửi toàn bộ bản ghi lên để thay thế hoàn toàn; `PATCH` chỉ gửi đúng 1–2 trường cần cập nhật một phần (ví dụ chỉ gửi `{ done: true }`).' },
          { term: 'Tính chất Idempotency (Lũy đẳng)', detail: 'Một thao tác gọi 1 lần hay gọi lặp lại 5 lần liên tiếp với cùng dữ liệu vẫn cho ra trạng thái hệ thống y hệt nhau: `GET`, `PUT`, `DELETE` có tính Idempotent; còn `POST` mặc định KHÔNG Idempotent (gọi 5 lần tạo ra 5 đơn hàng trùng, trừ khi dùng `Idempotency-Key`).' },
          { term: '3 lớp Assert API chuẩn', detail: '1. Exact HTTP Status (`200`/`201`) -> 2. Kiểu dữ liệu & Schema (`typeof id === "number"`, định dạng ISO date) -> 3. Nghiệp vụ & Persistence (`GET` lại xác nhận DB thực sự đã lưu).' },
        ],
        codeWalkthrough: {
          caption: 'Kiểm thử vòng đời CRUD API trọn vẹn (POST -> PATCH -> GET verify -> DELETE -> 404):',
          code: `test('Chu trình CRUD và kiểm chứng lưu trữ thực tế trên /api/tasks', async ({ request }) => {
  // 1. CREATE (POST -> 201) + Kiểm tra kiểu dữ liệu trả về
  const createRes = await request.post('/api/tasks', {
    data: { title: 'Kiểm tra Idempotency' },
  });
  expect(createRes.status()).toBe(201);
  const created = await createRes.json();
  expect(created).toEqual(
    expect.objectContaining({
      id: expect.any(Number),
      title: 'Kiểm tra Idempotency',
      done: false,
    }),
  );

  // 2. PARTIAL UPDATE (PATCH -> 200): Chỉ gửi riêng trường 'done' cần sửa
  const patchRes = await request.patch(\`/api/tasks/\${created.id}\`, { data: { done: true } });
  expect(patchRes.status()).toBe(200);

  // 3. PERSISTENCE CHECK (GET -> 200): Đọc lại xác nhận dữ liệu thực sự đã lưu chứ không chỉ trả giả trên RAM
  const getRes = await request.get(\`/api/tasks/\${created.id}\`);
  expect((await getRes.json()).done).toBe(true);

  // 4. DELETE -> 200 & Gọi GET lại phải ra đúng 404
  expect((await request.delete(\`/api/tasks/\${created.id}\`)).status()).toBe(200);
  expect((await request.get(\`/api/tasks/\${created.id}\`)).status()).toBe(404);
});`,
        },
        antiPatterns: [
          {
            bad: 'Gọi `POST` tạo đơn xong chỉ nhìn response của lệnh `POST` thấy `200` là kết thúc bài test.',
            good: 'Kiểm tra cả response của `POST` lẫn gọi `GET` (hoặc kiểm tra trên UI) để chắc chắn dữ liệu đã được ghi bền xuống Database.',
            reason: 'Bắt trọn các lỗi Backend trả JSON đẹp từ bộ nhớ tạm nhưng transaction ghi xuống Database bị rollback âm thầm.',
          },
          {
            bad: 'Tin tưởng tuyệt đối vào `res.ok()` mà bỏ qua trường `success` / `errorCode` bên trong body JSON.',
            good: 'Luôn parse body JSON kiểm tra cả cấu trúc schema lẫn giá trị logic nghiệp vụ.',
            reason: 'Chặn đứng lỗi "HTTP 200 OK nhưng ruột báo lỗi nghiệp vụ".',
          },
        ],
        interviewQA: [
          {
            q: 'Idempotency trong REST API là gì? Giữa POST, PUT, PATCH và DELETE thì phương thức nào có tính Idempotent?',
            a: 'Idempotency nghĩa là thực hiện cùng một request 1 lần hay lặp lại nhiều lần liên tiếp thì trạng thái dữ liệu trên server vẫn giống hệt như làm 1 lần. `GET`, `PUT` (ghi đè toàn bộ về cùng giá trị) và `DELETE` (xóa xong bản ghi đã biến mất) mang tính Idempotent theo chuẩn HTTP. Ngược lại, `POST` không Idempotent vì gọi nhiều lần sẽ tạo ra nhiều bản ghi trùng lặp (trong thanh toán phải gắn thêm header `Idempotency-Key` để chống trừ tiền hai lần).',
          },
        ],
      },
      myReport: null,
    },
  ],
};
