import { getSiteProperties, getSiteSettings, listLocations } from '@/lib/site/data';
import HomeSections from '@/components/site/HomeSections';

export default async function HomePage() {
  const [settings, all] = await Promise.all([getSiteSettings(), getSiteProperties()]);
  const properties = all.filter((p) => p.isActive);
  return <HomeSections data={{ settings, properties, locations: listLocations(all) }} />;
}
