import DesignerWizard from '@/components/site-designer/DesignerWizard';

export default function EditSiteDesignerPage({ params }: { params: { id: string } }) {
  return (
    <div className="-m-8">
      <DesignerWizard />
    </div>
  );
}
