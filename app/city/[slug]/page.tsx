import { CityDashboard } from '@/components/resqswarm/city-dashboard'

export default async function CityDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return <CityDashboard slug={slug} />
}
