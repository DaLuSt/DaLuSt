export const site = {
  brand: 'DaLuSt',
  name: 'Daan Steur',
  jobTitle: 'Data Architect',
  tagline: 'Turning Complexity into Clarity.',
  description:
    'Daan Steur is a data architect in the mobility sector, and builds open-source projects that make complex public information easier to follow.',
  email: 'DaLuSt1997@proton.me',
} as const;

/** Only accounts that Daan has confirmed. */
export const socialLinks = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/daansteur/' },
  { label: 'GitHub', href: 'https://github.com/DaLuSt' },
] as const;

/** Only destinations that exist. Sections become pages in later phases; Insights follows with the first article. */
export const navigation = [
  { label: 'Projects', href: '/#projects' },
  { label: 'Expertise', href: '/#expertise' },
  { label: 'Experience', href: '/#experience' },
  { label: 'About', href: '/#about' },
  { label: 'Contact', href: '/#contact' },
] as const;
