// Villa photos live at /villas/<slug>/NN.webp (1280px) with a 640px copy at
// /villas/<slug>/sm/NN.webp and a 320px one at /villas/<slug>/xs/NN.webp. Other URLs (uploads, external) pass through as-is.
const VILLA_PHOTO = /^\/villas\/([^/]+)\/(\d+\.webp)$/;

export function smallPhoto(url: string | undefined): string | undefined {
  if (!url) return url;
  const m = url.match(VILLA_PHOTO);
  return m ? `/villas/${m[1]}/sm/${m[2]}` : url;
}

/** 320px copy at /villas/<slug>/xs/NN.webp, for small thumbnails. */
export function thumbPhoto(url: string | undefined): string | undefined {
  if (!url) return url;
  const m = url.match(VILLA_PHOTO);
  return m ? `/villas/${m[1]}/xs/${m[2]}` : url;
}

/**
 * src/srcSet/sizes for an <img>, so phones and small cards get the 640px copy.
 * `sizes` describes how wide the image is drawn on screen.
 */
export function photoProps(url: string | undefined, sizes: string) {
  if (!url || !VILLA_PHOTO.test(url)) return { src: url };
  return { src: smallPhoto(url), srcSet: `${smallPhoto(url)} 640w, ${url} 1280w`, sizes };
}
