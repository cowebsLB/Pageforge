import type { Project } from '@pageforge/domain';
import { buildPreviewDocument } from '@pageforge/domain';

type PreviewPaneProps = {
  project: Project;
  pageId: string | null;
};

export function PreviewPane({ project, pageId }: PreviewPaneProps) {
  const previewDocument = buildPreviewDocument(project, pageId);

  return (
    <div className="overflow-hidden rounded-[28px] border border-pageforge-line">
      <iframe className="h-[540px] w-full bg-white" srcDoc={previewDocument} title="Page preview" />
    </div>
  );
}
