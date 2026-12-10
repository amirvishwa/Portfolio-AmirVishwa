import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export interface BreadcrumbItem {
  name: string;
  path: string;
}

interface SeoHeadProps {
  title: string;
  description: string;
  image?: string;
  breadcrumbs?: BreadcrumbItem[];
  schemaType?: 'ProfilePage' | 'AboutPage' | 'CollectionPage' | 'SoftwareSourceCode' | 'ContactPage';
  extraSchema?: Record<string, unknown>;
}

const CANONICAL_ORIGIN = 'https://portfolio-sahaya-amir-vishwa.vercel.app';
const DEFAULT_OG_IMAGE = '/assets/home/amir_portrait.jpg';

function upsertMetaTag(
  selector: string,
  attributeName: 'name' | 'property',
  attributeValue: string,
  content: string
) {
  let tag = document.head.querySelector<HTMLMetaElement>(selector);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attributeName, attributeValue);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

/**
 * Synchronizes per-route SEO metadata, canonical URL, Open Graph / Twitter tags,
 * and Schema.org BreadcrumbList + Page JSON-LD structured graphs for Search & AI crawlers.
 */
export const SeoHead: React.FC<SeoHeadProps> = ({
  title,
  description,
  image = DEFAULT_OG_IMAGE,
  breadcrumbs,
  schemaType = 'ProfilePage',
  extraSchema,
}) => {
  const { pathname } = useLocation();

  useEffect(() => {
    const cleanPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
    const canonicalUrl = `${CANONICAL_ORIGIN}${cleanPath}`;
    const absoluteImage = image.startsWith('http') ? image : `${CANONICAL_ORIGIN}${image}`;

    document.title = title;

    upsertMetaTag('meta[name="description"]', 'name', 'description', description);
    upsertMetaTag('meta[property="og:title"]', 'property', 'og:title', title);
    upsertMetaTag('meta[property="og:description"]', 'property', 'og:description', description);
    upsertMetaTag('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    upsertMetaTag('meta[property="og:image"]', 'property', 'og:image', absoluteImage);
    upsertMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', title);
    upsertMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', description);
    upsertMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', absoluteImage);

    // Canonical URL
    let canonicalLink = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonicalUrl);

    // Per-Route JSON-LD Structured Graph
    const graph: Record<string, unknown>[] = [
      {
        '@type': schemaType,
        url: canonicalUrl,
        name: title,
        description,
        primaryImageOfPage: absoluteImage,
        ...extraSchema,
      },
    ];

    if (breadcrumbs && breadcrumbs.length > 0) {
      graph.push({
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbs.map((item, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: item.name,
          item: `${CANONICAL_ORIGIN}${item.path}`,
        })),
      });
    }

    let script = document.head.querySelector<HTMLScriptElement>('script#route-jsonld');
    if (!script) {
      script = document.createElement('script');
      script.id = 'route-jsonld';
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': graph,
    });
  }, [title, description, image, breadcrumbs, schemaType, extraSchema, pathname]);

  return null;
};
