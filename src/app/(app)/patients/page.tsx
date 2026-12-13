import { getPatients, PatientList } from '@/features/patients';
import { requireMember } from '@/shared/lib/security/require-member';
import { getWorkspaceSummary } from '@/shared/lib/workspace/summary';

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function PatientsPage({ searchParams }: Props) {
  const member = await requireMember();
  const [{ timeZone }, params] = await Promise.all([getWorkspaceSummary(member), searchParams]);
  const list = await getPatients(params, timeZone);
  return <PatientList {...list} timeZone={timeZone} />;
}
