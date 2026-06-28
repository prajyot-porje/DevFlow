const SECTIONS_NEEDING_IMAGES = [
  'hero', 'about', 'product', 'service', 'gallery',
  'portfolio', 'blog', 'news', 'work', 'project', 'team', 'store', 'shop'
];

const SECTIONS_WITHOUT_IMAGES = [
  'navbar', 'footer', 'pricing', 'stats', 'metric', 'faq',
  'feature', 'contact', 'cta', 'testimonial', 'review', 'counter', 'nav'
];

function sectionNeedsImage(sectionName: string): boolean {
  const lower = sectionName.toLowerCase();
  const excluded = SECTIONS_WITHOUT_IMAGES.some(k => lower.includes(k));
  if (excluded) return false;
  return SECTIONS_NEEDING_IMAGES.some(k => lower.includes(k));
}

export interface SectionImages {
  primary: string;
  secondary: string;
}

export async function fetchSectionImages(
  imageKeywords: string[],
  sections: string[]
): Promise<Record<string, SectionImages>> {
  const apiKey = process.env.PEXELS_API_KEY;
  if (!apiKey) {
    console.warn('[PEXELS] PEXELS_API_KEY not set — skipping image fetch');
    return {};
  }

  const imageSections = sections.filter(sectionNeedsImage);
  if (imageSections.length === 0) return {};

  const sectionImages: Record<string, SectionImages> = {};

  for (let i = 0; i < imageSections.length; i++) {
    const section = imageSections[i];
    const keyword = imageKeywords[i % imageKeywords.length] || imageKeywords[0];
    const page = Math.floor(Math.random() * 5) + 1;

    try {
      const res = await fetch(
        `https://api.pexels.com/v1/search?query=${encodeURIComponent(keyword)}&per_page=3&page=${page}`,
        { headers: { Authorization: apiKey } }
      );

      if (!res.ok) {
        console.warn(`[PEXELS] Request failed for section "${section}": ${res.status}`);
        continue;
      }

      const data = await res.json();
      const photos: Array<{ src: { large: string } }> = data.photos || [];

      if (photos.length >= 2) {
        sectionImages[section] = {
          primary: photos[0].src.large,
          secondary: photos[1].src.large,
        };
      } else if (photos.length === 1) {
        sectionImages[section] = {
          primary: photos[0].src.large,
          secondary: photos[0].src.large,
        };
      }
    } catch (err) {
      console.warn(`[PEXELS] Fetch error for section "${section}":`, err);
      continue;
    }
  }

  console.log(`[PEXELS] Fetched images for sections: ${Object.keys(sectionImages).join(', ') || 'none'}`);
  return sectionImages;
}
