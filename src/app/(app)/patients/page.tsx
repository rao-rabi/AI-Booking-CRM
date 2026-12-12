import { UserRound } from 'lucide-react';

import { EmptyState } from '@/shared/components/empty-state';

export default function PatientsPage() {
  return (
    <EmptyState
      icon={UserRound}
      title="Patients"
      description="Patient records, medical history and the tooth chart arrive in the next release."
    />
  );
}
