/** The birthday page. Not linked anywhere, not in the sitemap, noindex. */
export const GIFT_PATH = "/for-you";

export const isGiftPath = (pathname: string | null) =>
  pathname === GIFT_PATH || !!pathname?.startsWith(`${GIFT_PATH}/`);
