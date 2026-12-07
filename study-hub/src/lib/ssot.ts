import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import type { StudyHubData } from '@/types/study';

const DATA_FILES = ['curriculum-part1.js', 'curriculum-part2.js', 'practice-tools.js', 'study-data.js'];

/**
 * Đọc trực tiếp kho dữ liệu SSOT từ thư mục study-hub/data/ trên Server Component.
 * Đảm bảo mọi lần AI cập nhật kết quả chấm bài vào data/curriculum-part*.js,
 * người dùng chỉ cần F5 trình duyệt là thấy dữ liệu mới ngay lập tức!
 */
export function loadStudyHubData(): StudyHubData {
  const dataDir = path.join(process.cwd(), 'data');
  const sandbox: { window: { STUDY_HUB_DATA?: StudyHubData } } = { window: {} };
  vm.createContext(sandbox);

  for (const fileName of DATA_FILES) {
    const fullPath = path.join(dataDir, fileName);
    const code = fs.readFileSync(fullPath, 'utf8');
    vm.runInContext(code, sandbox, { filename: fullPath });
  }

  if (!sandbox.window.STUDY_HUB_DATA) {
    throw new Error('Failed to load STUDY_HUB_DATA from SSOT data directory.');
  }

  return sandbox.window.STUDY_HUB_DATA;
}
