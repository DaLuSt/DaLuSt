export const site = {
  brand: 'DaLuSt',
  name: 'Daan Steur',
  jobTitle: 'Data Architect',
  tagline: 'Turning Complexity into Clarity.',
  description:
    'Daan Steur is a data architect in the mobility sector, and builds open-source projects that make complex public information easier to follow.',
  email: 'DaLuSt1997@proton.me',
} as const;

/** Shown with a shared link. Drawn by scripts/share-image.ts. */
export const shareImage = {
  path: '/share.png',
  width: 2400,
  height: 1260,
  alt: `${site.tagline} ${site.name}, ${site.jobTitle}. Tangled lines settle into even, parallel lines.`,
} as const;

/** Only accounts that Daan has confirmed. */
export const socialLinks = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/daansteur/' },
  { label: 'GitHub', href: 'https://github.com/DaLuSt' },
] as const;

/** Only destinations that exist. */
export const navigation = [
  { label: 'Projects', href: '/projects/' },
  { label: 'Insights', href: '/insights/' },
  { label: 'Experience', href: '/experience/' },
  { label: 'Skills', href: '/experience/#skills' },
  { label: 'About', href: '/#about' },
  { label: 'Contact', href: '/#contact' },
] as const;
