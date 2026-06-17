import type { SectionType } from '@pageforge/domain';

type SectionLibraryProps = {
  onInsert: (type: SectionType) => void;
};

const SECTION_OPTIONS: Array<{ type: SectionType; label: string; description: string }> = [
  { type: 'hero', label: 'Hero', description: 'Headline, intro copy, and CTAs.' },
  { type: 'about', label: 'About', description: 'Credibility and positioning section.' },
  { type: 'services', label: 'Services', description: 'Service cards and offer overview.' },
  { type: 'features', label: 'Features', description: 'Capability highlights for products or offers.' },
  { type: 'testimonials', label: 'Testimonials', description: 'Quotes and trust signals.' },
  { type: 'pricing', label: 'Pricing', description: 'Package or tier comparison.' },
  { type: 'faq', label: 'FAQ', description: 'Objection-handling questions and answers.' },
  { type: 'gallery', label: 'Gallery', description: 'Visual examples or portfolio cards.' },
  { type: 'cta', label: 'CTA', description: 'A strong conversion-focused close.' },
  { type: 'contact', label: 'Contact', description: 'Contact details and exportable form.' },
  { type: 'footer', label: 'Footer', description: 'Final brand/supporting close.' },
  { type: 'text', label: 'Text block', description: 'Flexible supporting copy section.' }
];

export function SectionLibrary({ onInsert }: SectionLibraryProps) {
  return (
    <div>
      <p className="text-xs uppercase tracking-[0.24em] text-pageforge-ember">Sections</p>
      <div className="mt-3 max-h-[360px] space-y-3 overflow-auto pr-1">
        {SECTION_OPTIONS.map((option) => (
          <button
            key={option.type}
            className="w-full rounded-2xl border border-pageforge-line px-4 py-3 text-left"
            onClick={() => onInsert(option.type)}
          >
            <div className="font-medium">{option.label}</div>
            <div className="text-sm text-pageforge-muted">{option.description}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
