import { getPatients, PatientList } from '@/features/patients';
import { requireMember } from '@/shared/lib/security/require-member';
import { getWorkspaceSummary } from '@/shared/lib/workspace/summary';

type Props = { searchParams: Promise<{ q?: string | string[]; page?: string | string[] }> };

export default async function PatientsPage({ searchParams }: Props) {
  const member = await requireMember();
  const [{ timeZone }, list] = await Promise.all([
    getWorkspaceSummary(member),
    getPatients(await searchParams),
  ]);
  return <PatientList {...list} timeZone={timeZone} />;
}
