// The Blog tab: the landing's stop pages, from their one source (apps/web/src/stopPages.ts; metro.config.js watches it).
import { STOP_POSTS } from '../../web/src/stopPages';
import { SITE_URL } from './api';

export const POSTS = STOP_POSTS.map((p) => ({ ...p, href: `${SITE_URL}/through-time/${p.slug}`, image: `${SITE_URL}${p.img}` }));
export const BLOG_URL = `${SITE_URL}/blog`;
