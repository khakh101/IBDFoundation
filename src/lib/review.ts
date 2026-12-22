// The site is a draft until the foundation launches it by setting SITE_LIVE=1. Until then it shows
// that its medical text awaits review, and search engines are asked to stay away. Once it is set,
// scripts/check-review.mjs refuses to build while any medical text has not been reviewed.
export const SITE_LIVE = process.env.SITE_LIVE === "1";
