import { loadStudyHubData } from '@/lib/ssot';
import { StudyHubShell } from '@/components/StudyHubShell';

export default function HomePage() {
  const data = loadStudyHubData();
  return <StudyHubShell data={data} />;
}
