import { getServices, ServicesOverview } from '@/features/practice';

export default async function ServicesPage() {
  return <ServicesOverview {...await getServices()} />;
}
