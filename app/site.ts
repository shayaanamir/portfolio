/**
 * The site's public address, used for absolute links in metadata, the sitemap and robots.txt.
 * Set NEXT_PUBLIC_SITE_URL once you have a custom domain; on Vercel the production
 * domain is picked up automatically until then.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000')
).replace(/\/$/, '');

export const SITE_NAME = 'Shayaan Amir';
export const SITE_TITLE = 'Shayaan Amir — Software Developer';
export const SITE_DESCRIPTION =
  'Shayaan Amir, Software Developer in Mumbai. Computer Engineering student (CGPA 9.47) working in Python, Java and TypeScript on code analysis tools, AI-powered search, and the services and apps around them.';
