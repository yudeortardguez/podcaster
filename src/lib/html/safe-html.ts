import DOMPurify from 'dompurify';

/** Removes scripts, event handlers and other dangerous markup, keeping the formatting. */
export const toSafeHtml = (html: string) => DOMPurify.sanitize(html);
