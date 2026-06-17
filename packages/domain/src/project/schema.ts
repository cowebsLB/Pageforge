import { z } from 'zod';

export const PROJECT_VERSION = 1;

export const themeSchema = z.object({
  accent: z.string(),
  background: z.string(),
  foreground: z.string(),
  muted: z.string(),
  surface: z.string(),
  line: z.string(),
  fontFamily: z.string(),
  radius: z.number().min(0).max(32)
});

export const siteMetadataSchema = z.object({
  id: z.string(),
  name: z.string(),
  tagline: z.string(),
  description: z.string(),
  siteUrl: z.string().optional(),
  logoAssetId: z.string().optional(),
  logoText: z.string().optional(),
  socialImageAssetId: z.string().optional(),
  contactEmail: z.string().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  footerBlurb: z.string().optional()
});

export const pageMetadataSchema = z.object({
  title: z.string(),
  description: z.string()
});

export const sectionTypeSchema = z.enum([
  'hero',
  'about',
  'services',
  'features',
  'testimonials',
  'pricing',
  'faq',
  'gallery',
  'cta',
  'contact',
  'footer',
  'text'
]);

export const sectionItemSchema = z.object({
  id: z.string(),
  title: z.string(),
  body: z.string().optional(),
  meta: z.string().optional(),
  href: z.string().optional(),
  assetId: z.string().optional()
});

export const sectionPropsSchema = z.object({
  eyebrow: z.string().optional(),
  heading: z.string(),
  body: z.string(),
  primaryCtaLabel: z.string().optional(),
  primaryCtaHref: z.string().optional(),
  secondaryCtaLabel: z.string().optional(),
  secondaryCtaHref: z.string().optional(),
  imageAssetId: z.string().optional(),
  formAction: z.string().optional(),
  formSubmitLabel: z.string().optional(),
  items: z.array(sectionItemSchema).default([]),
  backgroundTone: z.enum(['default', 'accent', 'muted']).default('default')
});

export const sectionSchema = z.object({
  id: z.string(),
  type: sectionTypeSchema,
  props: sectionPropsSchema
});

export const pageSchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string(),
  metadata: pageMetadataSchema,
  sections: z.array(sectionSchema)
});

export const reusableSectionSchema = z.object({
  id: z.string(),
  name: z.string(),
  section: sectionSchema
});

export const assetSchema = z.object({
  id: z.string(),
  fileName: z.string(),
  relativePath: z.string(),
  mimeType: z.string(),
  previewDataUrl: z.string().optional()
});

export const navigationItemSchema = z.object({
  pageId: z.string(),
  label: z.string(),
  slug: z.string()
});

export const projectSchema = z.object({
  version: z.literal(PROJECT_VERSION),
  metadata: siteMetadataSchema,
  navigation: z.array(navigationItemSchema),
  pages: z.array(pageSchema),
  reusableSections: z.array(reusableSectionSchema),
  assets: z.array(assetSchema),
  theme: themeSchema
});

export type Theme = z.infer<typeof themeSchema>;
export type SiteMetadata = z.infer<typeof siteMetadataSchema>;
export type PageMetadata = z.infer<typeof pageMetadataSchema>;
export type SectionItem = z.infer<typeof sectionItemSchema>;
export type SectionProps = z.infer<typeof sectionPropsSchema>;
export type Project = z.infer<typeof projectSchema>;
export type Page = z.infer<typeof pageSchema>;
export type Section = z.infer<typeof sectionSchema>;
export type SectionType = z.infer<typeof sectionTypeSchema>;
export type ReusableSection = z.infer<typeof reusableSectionSchema>;
export type Asset = z.infer<typeof assetSchema>;
export type NavigationItem = z.infer<typeof navigationItemSchema>;
