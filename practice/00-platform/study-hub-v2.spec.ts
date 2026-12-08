import crypto from 'node:crypto';
import { test, expect, type APIRequestContext } from '@playwright/test';

const HUB_URL = 'http://127.0.0.1:4174';
const DEV_HMAC_SECRET = 'local-dev-playwright-handbook-hmac-secret-2026';

function signDevApprovalToken(email: string): string {
  return crypto
    .createHmac('sha256', DEV_HMAC_SECRET)
    .update(`approve-v1:${email.trim().toLowerCase()}`)
    .digest('hex');
}

async function signInLocalTestUser(request: APIRequestContext, email: string, name: string) {
  const csrfRes = await request.get(`${HUB_URL}/api/auth/csrf`);
  expect(csrfRes.ok()).toBeTruthy();
  const { csrfToken } = await csrfRes.json();

  const loginRes = await request.post(`${HUB_URL}/api/auth/callback/local-test`, {
    form: {
      csrfToken,
      email,
      name,
      callbackUrl: HUB_URL,
    },
  });
  expect(loginRes.status()).toBeLessThan(400);
}

test.describe('Playwright Handbook — SDD, Gmail Approval Gate, Cloud Progress & Responsive Verification', () => {
  test('US1 (Guest Teaser C01): Xem thử trọn vẹn Bài C01, 0% Emoji, và khóa từ Bài C02 & các tab luyện tập @smoke', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(HUB_URL);

    // Tên trang web chuẩn Playwright Handbook, không lộ chữ SDD và 0% emoji màu lòe loẹt
    await expect(page).toHaveTitle(/Playwright Handbook/);
    await expect(page.locator('#topbar-brand')).toContainText('Playwright Handbook');
    await expect(page.locator('body')).not.toContainText('SDD');
    const bodyText = await page.locator('body').innerText();
    expect(/\p{Extended_Pictographic}/u.test(bodyText), 'Giao diện không được chứa emoji màu lòe loẹt').toBe(false);

    // Khách đọc được trọn vẹn Bài C01 với tô màu code & mục lục bên phải
    await expect(page.locator('#lesson-toc')).toBeVisible();
    await expect(page.locator('.code-block .tok-kw').first()).toBeVisible();
    await expect(page.locator('#sec-step4')).toBeVisible();

    // Bộ lọc Junior (21) hiển thị chính xác 21 bài cốt lõi trong danh mục
    await page.locator('#level-filter-pills').getByRole('button', { name: /Junior \(21\)/ }).click();
    await expect(page.locator('#lesson-list .lesson-item')).toHaveCount(21);

    // Bấm vào bài C02 hoặc tab Luyện Phản Xạ -> Hiển thị cổng yêu cầu Đăng nhập Google
    await page.locator('#lesson-list .lesson-item[data-lesson-id="C02"]').click();
    await expect(page.locator('#access-gate-view')).toBeVisible();
    await expect(page.locator('#google-signin-btn')).toBeVisible();

    // Quay lại bài xem thử C01 mượt mà
    await page.locator('#back-to-c01-preview-btn').click();
    await expect(page.locator('.lesson-title')).toContainText('C01');

    // Chuyển qua tab Luyện Phản Xạ khi chưa đăng nhập cũng được bảo vệ bởi Access Gate
    await page.locator('.nav-tabs').getByRole('button', { name: 'Luyện Phản Xạ' }).click();
    await expect(page.locator('#access-gate-view')).toBeVisible();

    expect(errors).toEqual([]);
  });

  test('US3 & US4 (Gmail Approval + Self-Paced Completion): Xin quyền -> Admin duyệt chống scanner -> Hoàn thành bài học & lưu Cloud @smoke', async ({
    browser,
  }) => {
    const uniqueEmail = `learner.${Date.now()}@gmail.com`;
    const learnerContext = await browser.newContext({ viewport: { width: 1366, height: 860 } });
    const adminContext = await browser.newContext({ viewport: { width: 1280, height: 820 } });

    try {
      await signInLocalTestUser(learnerContext.request, uniqueEmail, 'Nam QA Learner');
      const learnerPage = await learnerContext.newPage();
      await learnerPage.goto(HUB_URL);

      // Học viên mới đăng nhập chọn C02 -> Nhập lời nhắn gửi Admin xin phê duyệt
      await learnerPage.locator('#lesson-list .lesson-item[data-lesson-id="C02"]').click();
      await expect(learnerPage.locator('#access-request-note')).toBeVisible();
      await learnerPage.locator('#access-request-note').fill('Mình là Nam nhóm QA xin vào ôn phỏng vấn');
      await learnerPage.locator('#submit-access-request-btn').click();
      await expect(learnerPage.locator('#pending-approval-box')).toBeVisible();

      // Admin mở link từ Gmail: GET chỉ hiển thị trang xác nhận (chống trình quét virus tự duyệt!)
      const token = signDevApprovalToken(uniqueEmail);
      const adminPage = await adminContext.newPage();
      await adminPage.goto(
        `${HUB_URL}/admin/approve?email=${encodeURIComponent(uniqueEmail)}&token=${encodeURIComponent(token)}`,
      );
      await expect(adminPage.locator('#approve-decision-card')).toContainText(uniqueEmail);
      await expect(adminPage.locator('#approve-decision-card')).toContainText('pending');

      // Chỉ khi bấm nút Xác nhận Phê duyệt (POST) tài khoản mới chuyển sang approved
      await adminPage.locator('#confirm-approve-btn').click();
      await expect(adminPage.locator('#confirm-approve-btn')).toContainText('Đã phê duyệt thành công');

      // Học viên bấm Kiểm tra trạng thái -> Mở khóa ngay lập tức Bài C02!
      await learnerPage.locator('#refresh-approval-status-btn').click();
      await expect(learnerPage.locator('.lesson-title')).toContainText('C02');

      // Học viên bấm "Đánh dấu hoàn thành bài C02" & lưu ghi chú cá nhân (đợi đúng gói PUT /api/progress thay vì waitForTimeout!)
      const completeSync = learnerPage.waitForResponse(
        (res) => res.url().includes('/api/progress') && res.request().method() === 'PUT' && res.ok(),
      );
      await learnerPage.locator('#mark-lesson-complete-btn').click();
      await completeSync;
      await expect(learnerPage.locator('#top-progress-badge')).toContainText('Junior 1/21 · Tổng 1/42');

      const noteSync = learnerPage.waitForResponse(
        (res) => res.url().includes('/api/progress') && res.request().method() === 'PUT' && res.ok(),
      );
      await learnerPage.locator('#personal-note-input').fill('BrowserContext cô lập cookies hoàn toàn!');
      await noteSync;

      // Reload trang kiểm chứng dữ liệu bền vững theo Gmail từ Cloud Store
      await learnerPage.reload();
      await expect(learnerPage.locator('.lesson-title')).toContainText('C02');
      await expect(learnerPage.locator('#top-progress-badge')).toContainText('Junior 1/21 · Tổng 1/42');
      await expect(learnerPage.locator('#personal-note-input')).toHaveValue(
        'BrowserContext cô lập cookies hoàn toàn!',
      );

      // Các công cụ Luyện Phản Xạ, Quiz Soi Bug và Cheat Sheet đều mở khóa đầy đủ
      await learnerPage.locator('.nav-tabs').getByRole('button', { name: 'Luyện Phản Xạ' }).click();
      await learnerPage.locator('#flashcard-flip-box').click();
      await expect(learnerPage.locator('#flashcard-flip-box')).toContainText('Đáp án mẫu:');
      await learnerPage.getByRole('button', { name: /Thuộc làu/ }).click();

      await learnerPage.getByRole('button', { name: /Quiz & Soi Bug Code/ }).click();
      await learnerPage.locator('.quiz-option[data-qid="Q01"][data-opt="0"]').click();
      await expect(learnerPage.getByText('Chính xác!')).toBeVisible();

      await learnerPage.locator('.nav-tabs').getByRole('button', { name: 'Cheat Sheet' }).click();
      await learnerPage.locator('#cheat-search-input').fill('403');
      await expect(learnerPage.locator('#view-cheatsheet')).toContainText('403 No Permission');

      // Admin đăng nhập vào tab Quản Trị -> thấy học viên đã hoàn thành 1/42 bài và xóa vĩnh viễn 2 bước an toàn
      await signInLocalTestUser(adminContext.request, 'trungminh203@gmail.com', 'Minh Trung');
      await adminPage.goto(HUB_URL);
      await adminPage.locator('.nav-tabs').getByRole('button', { name: /Quản Trị/ }).click();
      const learnerRow = adminPage.locator(`#view-admin [data-user-email="${uniqueEmail}"]`);
      await expect(learnerRow).toBeVisible();
      await expect(learnerRow).toContainText('1/42');
      await learnerRow.locator('[data-action="prompt-delete-user"]').click();
      await learnerRow.locator('[data-action="confirm-delete-user"]').click();
      await expect(learnerRow).toHaveCount(0);
    } finally {
      await learnerContext.close();
      await adminContext.close();
    }
  });

  test('US2: iPhone 16 (393x852), Mobile nhỏ (360x800) & Tablet (768x1024) KHÔNG đè chữ Topbar & 0px tràn ngang @smoke', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 393, height: 852 });
    await page.goto(HUB_URL);

    // Chứng minh bằng Bounding Box: Cụm chữ Playwright Handbook bên trái KHÔNG chạm cụm nút bên phải (đã thêm nút Đăng nhập)
    const brandBox = await page.locator('#topbar-brand').boundingBox();
    const actionsBox = await page.locator('#topbar-actions').boundingBox();
    expect(brandBox).not.toBeNull();
    expect(actionsBox).not.toBeNull();
    const gapBetweenBrandAndActions = actionsBox!.x - (brandBox!.x + brandBox!.width);
    expect(gapBetweenBrandAndActions, 'Khoảng cách trống trên Topbar iPhone 16 (393px)').toBeGreaterThanOrEqual(16);

    // Chữ "Playwright Handbook" hiển thị trọn vẹn 100%, không bị cắt dấu "..." trên iPhone 16
    const isTitleTruncated = await page
      .locator('#topbar-title-text')
      .evaluate((el) => el.scrollWidth > el.clientWidth);
    expect(isTitleTruncated, 'Tiêu đề Playwright Handbook không bị cắt chữ trên iPhone 16').toBe(false);

    const checkNoOverflow = async (label: string) => {
      const dims = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }));
      expect(dims.scrollWidth, `Tràn khung ngang ở màn hình ${label}`).toBeLessThanOrEqual(dims.innerWidth);
    };

    await checkNoOverflow('iPhone 16 (393x852) Handbook C01');

    // Khi bật Dark Mode trên iPhone 16, meta[name="theme-color"] và màu nền html đồng bộ sang #242526 để xóa viền trắng Safari
    await page.locator('#theme-toggle-btn').click();
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#242526');
    const htmlBg = await page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor);
    expect(htmlBg).toBe('rgb(36, 37, 38)');

    // Mở ngăn kéo danh mục bài học, chọn C20 -> Drawer tự đóng và hiển thị Access Gate gọn gàng không tràn ngang
    await page.locator('#mobile-drawer-btn').click();
    await expect(page.locator('#lesson-sidebar')).toHaveClass(/open/);
    await page.locator('#lesson-list .lesson-item[data-lesson-id="C20"]').click();
    await expect(page.locator('#lesson-sidebar')).not.toHaveClass(/open/);
    await expect(page.locator('#access-gate-view')).toBeVisible();
    await checkNoOverflow('iPhone 16 Access Gate C20');

    // Chuyển qua toàn bộ 5 chế độ bằng thanh điều hướng đáy
    for (const tab of ['practice', 'cheatsheet', 'report', 'mistakes'] as const) {
      await page.locator(`.bottom-nav-btn[data-tab="${tab}"]`).click();
      await checkNoOverflow(`iPhone 16 Tab ${tab}`);
    }

    // Kiểm tra thêm màn hình Android nhỏ 360x800 và iPad 768x1024
    await page.setViewportSize({ width: 360, height: 800 });
    await page.locator('.bottom-nav-btn[data-tab="handbook"]').click();
    const b360 = await page.locator('#topbar-brand').boundingBox();
    const a360 = await page.locator('#topbar-actions').boundingBox();
    expect(a360!.x - (b360!.x + b360!.width)).toBeGreaterThanOrEqual(8);
    await checkNoOverflow('Compact Mobile 360x800');

    await page.setViewportSize({ width: 768, height: 1024 });
    await checkNoOverflow('Tablet 768x1024');
  });
});
