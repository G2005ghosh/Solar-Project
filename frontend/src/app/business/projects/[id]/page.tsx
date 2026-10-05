import { redirect } from 'next/navigation';

export default async function ProjectIndexRedirect({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  redirect(`/business/projects/${id}/overview`);
}