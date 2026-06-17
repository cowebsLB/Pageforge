import {
  PROJECT_VERSION,
  type NavigationItem,
  type Page,
  type Project,
  type Section,
  type SectionItem,
  type SectionType,
  type SiteMetadata,
  type Theme
} from './schema';

export type ProjectTemplateId = 'consulting' | 'agency' | 'startup';

export type ProjectTemplateSummary = {
  id: ProjectTemplateId;
  name: string;
  description: string;
};

const PROJECT_TEMPLATES: ProjectTemplateSummary[] = [
  {
    id: 'consulting',
    name: 'Consulting Studio',
    description: 'Service-focused layout for consultants, agencies, and local businesses.'
  },
  {
    id: 'agency',
    name: 'Creative Agency',
    description: 'Portfolio and testimonial-heavy structure for client work and team credibility.'
  },
  {
    id: 'startup',
    name: 'Startup Launch',
    description: 'Product-oriented homepage with feature, pricing, and FAQ sections.'
  }
];

function makeId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

function createItem(title: string, body: string, meta?: string): SectionItem {
  return { id: makeId('item'), title, body, meta };
}

export function createDefaultSection(type: SectionType): Section {
  switch (type) {
    case 'hero':
      return {
        id: makeId('section'),
        type,
        props: {
          eyebrow: 'Build your site fast',
          heading: 'Launch a polished website without touching code',
          body: 'PageForge helps non-technical teams compose responsive websites with structured sections and reusable styles.',
          primaryCtaLabel: 'Get in touch',
          primaryCtaHref: '#contact',
          secondaryCtaLabel: 'See services',
          secondaryCtaHref: '#services',
          items: [],
          backgroundTone: 'accent'
        }
      };
    case 'about':
      return {
        id: makeId('section'),
        type,
        props: {
          eyebrow: 'About',
          heading: 'Explain who you help and why clients trust you',
          body: 'Use this section to present your experience, working style, and the results clients can expect.',
          items: [],
          backgroundTone: 'default'
        }
      };
    case 'services':
    case 'features':
      return {
        id: makeId('section'),
        type,
        props: {
          eyebrow: type === 'services' ? 'Services' : 'Features',
          heading: type === 'services' ? 'What you can offer' : 'What makes your offer compelling',
          body: 'Summarize the main capabilities or services you want visitors to understand at a glance.',
          items: [
            createItem('Strategy', 'Plan the right direction before building.'),
            createItem('Execution', 'Turn approved ideas into polished launch-ready pages.'),
            createItem('Optimization', 'Refine copy, structure, and conversion flow.')
          ],
          backgroundTone: 'default'
        }
      };
    case 'testimonials':
      return {
        id: makeId('section'),
        type,
        props: {
          eyebrow: 'Testimonials',
          heading: 'Proof from clients and customers',
          body: 'Add short quotes that make trust visible before visitors reach out.',
          items: [
            createItem('“The site finally feels like our business.”', 'Clear process, fast delivery, and much stronger conversion flow.', 'A. Client'),
            createItem('“We launched without the usual back-and-forth.”', 'The structure made it easy to review and approve content quickly.', 'B. Founder')
          ],
          backgroundTone: 'muted'
        }
      };
    case 'pricing':
      return {
        id: makeId('section'),
        type,
        props: {
          eyebrow: 'Pricing',
          heading: 'Show simple package options',
          body: 'Use clear package names and what each includes.',
          items: [
            createItem('Starter', 'Single-page site with launch essentials.', '$900'),
            createItem('Growth', 'Multi-page marketing site with stronger messaging.', '$1,800'),
            createItem('Premium', 'Higher-touch positioning, polish, and rollout.', '$3,200')
          ],
          backgroundTone: 'default'
        }
      };
    case 'faq':
      return {
        id: makeId('section'),
        type,
        props: {
          eyebrow: 'FAQ',
          heading: 'Answer the questions that block contact',
          body: 'Pre-handle typical objections, timing, and process questions.',
          items: [
            createItem('How fast can we launch?', 'A focused site can be planned and published quickly once content is ready.'),
            createItem('Can we update it later?', 'Yes. The structure is meant to stay easy to edit and expand.')
          ],
          backgroundTone: 'muted'
        }
      };
    case 'gallery':
      return {
        id: makeId('section'),
        type,
        props: {
          eyebrow: 'Gallery',
          heading: 'Show visual proof of the work',
          body: 'Use image cards for portfolio, product, or service examples.',
          items: [
            createItem('Project one', 'Use an imported asset or leave a placeholder.'),
            createItem('Project two', 'Each gallery item can include an image and a short caption.'),
            createItem('Project three', 'Ideal for portfolios and case-study previews.')
          ],
          backgroundTone: 'default'
        }
      };
    case 'cta':
      return {
        id: makeId('section'),
        type,
        props: {
          eyebrow: 'Ready',
          heading: 'Invite the next action clearly',
          body: 'Use a short conversion-focused close with one strong action.',
          primaryCtaLabel: 'Start the conversation',
          primaryCtaHref: '#contact',
          items: [],
          backgroundTone: 'accent'
        }
      };
    case 'contact':
      return {
        id: makeId('section'),
        type,
        props: {
          eyebrow: 'Contact',
          heading: 'Make it easy to reach you',
          body: 'Display contact details and provide a form action endpoint for exported submissions.',
          formAction: 'https://example.com/form-endpoint',
          formSubmitLabel: 'Send message',
          items: [],
          backgroundTone: 'default'
        }
      };
    case 'footer':
      return {
        id: makeId('section'),
        type,
        props: {
          heading: 'Footer',
          body: 'Add a final line about your company, location, or service area.',
          items: [],
          backgroundTone: 'muted'
        }
      };
    case 'text':
    default:
      return {
        id: makeId('section'),
        type: 'text',
        props: {
          heading: 'Tell visitors what makes you different',
          body: 'Use this text block to explain your offer, value, or process in a clear way.',
          items: [],
          backgroundTone: 'default'
        }
      };
  }
}

export function createDefaultPage(name = 'Home', slug = '', sectionTypes?: SectionType[]): Page {
  return {
    id: makeId('page'),
    name,
    slug,
    metadata: {
      title: name,
      description: 'PageForge generated page'
    },
    sections: (sectionTypes ?? ['hero', 'features', 'about', 'cta', 'contact', 'footer']).map(createDefaultSection)
  };
}

function createTheme(overrides?: Partial<Theme>): Theme {
  return {
    accent: '#d97706',
    background: '#111827',
    foreground: '#f8fafc',
    muted: '#94a3b8',
    surface: '#172033',
    line: 'rgba(148, 163, 184, 0.18)',
    fontFamily: 'Inter, system-ui, sans-serif',
    radius: 18,
    ...overrides
  };
}

function createMetadata(name: string, overrides?: Partial<SiteMetadata>): SiteMetadata {
  return {
    id: makeId('project'),
    name,
    tagline: 'A better first impression on the web',
    description: 'A PageForge website project',
    logoText: name,
    footerBlurb: 'Built with PageForge.',
    ...overrides
  };
}

function navigationFromPages(pages: Page[]): NavigationItem[] {
  return pages.map((page) => ({
    pageId: page.id,
    label: page.name,
    slug: page.slug
  }));
}

export function getProjectTemplateSummaries(): ProjectTemplateSummary[] {
  return PROJECT_TEMPLATES;
}

export function createProjectFromTemplate(name: string, templateId: ProjectTemplateId): Project {
  switch (templateId) {
    case 'agency': {
      const home = createDefaultPage('Home', '', ['hero', 'services', 'gallery', 'testimonials', 'cta', 'footer']);
      const services = createDefaultPage('Services', 'services', ['services', 'pricing', 'faq', 'footer']);
      return {
        version: PROJECT_VERSION,
        metadata: createMetadata(name, {
          tagline: 'Creative websites for brands that need stronger positioning',
          description: 'Creative agency website built with PageForge.'
        }),
        navigation: navigationFromPages([home, services]),
        pages: [home, services],
        reusableSections: [],
        assets: [],
        theme: createTheme({
          accent: '#f59e0b',
          surface: '#1b2538'
        })
      };
    }
    case 'startup': {
      const home = createDefaultPage('Home', '', ['hero', 'features', 'pricing', 'faq', 'cta', 'footer']);
      const contact = createDefaultPage('Contact', 'contact', ['contact', 'footer']);
      return {
        version: PROJECT_VERSION,
        metadata: createMetadata(name, {
          tagline: 'Clarify the product, value, and next step',
          description: 'Startup launch site built with PageForge.'
        }),
        navigation: navigationFromPages([home, contact]),
        pages: [home, contact],
        reusableSections: [],
        assets: [],
        theme: createTheme({
          accent: '#22c55e',
          surface: '#13251f'
        })
      };
    }
    case 'consulting':
    default: {
      const home = createDefaultPage('Home', '', ['hero', 'about', 'services', 'testimonials', 'contact', 'footer']);
      const about = createDefaultPage('About', 'about', ['about', 'faq', 'footer']);
      return {
        version: PROJECT_VERSION,
        metadata: createMetadata(name, {
          tagline: 'Trusted guidance with a site that feels credible from the first scroll',
          description: 'Consulting website built with PageForge.'
        }),
        navigation: navigationFromPages([home, about]),
        pages: [home, about],
        reusableSections: [],
        assets: [],
        theme: createTheme()
      };
    }
  }
}

export function createDefaultProject(name: string, templateId: ProjectTemplateId = 'consulting'): Project {
  return createProjectFromTemplate(name, templateId);
}
