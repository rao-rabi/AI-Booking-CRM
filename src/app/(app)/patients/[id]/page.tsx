import { notFound } from 'next/navigation';

import { getPatientRecord, PatientRecord } from '@/features/patients';
import { requireMember } from '@/shared/lib/security/require-member';
import { getWorkspaceSummary } from '@/shared/lib/workspace/summary';

type Props = { params: Promise<{ id: string }> };

export default async function PatientPage({ params }: Props) {
  const member = await requireMember();
  const [{ timeZone }, record] = await Promise.all([
    getWorkspaceSummary(member),
    getPatientRecord((await params).id),
  ]);
  if (!record) notFound();
  return <PatientRecord {...record} timeZone={timeZone} />;
}
