/** The figures on the project pages: which ones, and how they follow from the data that each project publishes. No network. */

export interface Figure {
  value: number;
  label: string;
}
export interface ProjectFigures {
  /** Day on which the project made these data. */
  date: string;
  figures: Figure[];
  activity?: Activity;
}
export interface Activity {
  /** Day of the last change by a person or by a coding agent that works for one, not by a scheduled bot. */
  changed: string;
  release?: { name: string; date: string; url: string };
}
interface Source {
  /** On GitHub, for the last change and the latest release. */
  repo: string;
  urls: string[];
  // The data come from outside and are checked by `checked`, not by types.
  read: (...data: any[]) => ProjectFigures;
}

const day = (moment: unknown) => String(moment).slice(0, 10);

// What LexScope itself counts as active: no confirmed publication yet.
const active = [
  'ingediend',
  'in behandeling bij de Tweede Kamer',
  'aangenomen door de Tweede Kamer',
  'besluit Eerste Kamer genomen',
  'aangenomen door de Eerste Kamer',
  'voorstel',
  'in behandeling bij Parlement en Raad',
  'voorlopig akkoord',
  'vastgesteld',
];

/** By file name of the project in src/content/projects/. */
export const sources: Record<string, Source> = {
  'vision-zero-monitor': {
    repo: 'DaLuSt/Vision-Zero-Monitor',
    urls: ['latest', 'countries', 'commitments', 'legislation'].map((name) => `https://dalust.github.io/Vision-Zero-Monitor/data/${name}.json`),
    read: (latest, countries, commitments, legislation) => ({
      date: day(latest.generated_at),
      figures: [
        { value: countries.countries.length, label: 'countries side by side' },
        { value: commitments.commitments.filter((item: any) => item.level === 'national').length, label: 'national strategies, quoted word for word' },
        { value: legislation.summary.acts_in_force, label: 'EU acts on road safety in force' },
        { value: latest.eu.fatalities, label: `road deaths in the EU in ${Number(latest.eu.period)}` },
      ],
    }),
  },
  'data-initiatives-atlas': {
    repo: 'DaLuSt/Data-Initiatives-Atlas',
    urls: ['https://dalust.github.io/Data-Initiatives-Atlas/graph.json'],
    read: ({ generated_at, stats }) => ({
      date: day(generated_at),
      figures: [
        { value: stats.countries, label: 'countries and territories' },
        { value: stats.legislation, label: 'laws, treaties and other legal acts' },
        { value: stats.organisations, label: 'organisations' },
        { value: stats.relationships, label: 'typed relationships' },
      ],
    }),
  },
  lexscope: {
    repo: 'DaLuSt/LexScope',
    urls: ['https://dalust.github.io/LexScope/export/dossiers.json'],
    read: ({ generated, dossiers }) => {
      // LexScope leaves budget laws out of its own figures.
      const counted = dossiers.filter((item: any) => item.kind !== 'begrotingswet');
      return {
        date: day(generated),
        figures: [
          { value: counted.length, label: 'dossiers' },
          { value: counted.filter((item: any) => item.origin === 'nl').length, label: 'from the Netherlands' },
          { value: counted.filter((item: any) => item.origin === 'eu').length, label: 'from the European Union' },
          { value: counted.filter((item: any) => active.includes(item.status.phase)).length, label: 'still on their way to publication' },
        ],
      };
    },
  },
  'architecture-knowledge-graph': {
    repo: 'ArchKnowledge/Architecture-Knowledge-Graph',
    urls: ['https://archknowledge.github.io/api/graph.json'],
    read: ({ version, nodes, edges }) => ({
      date: day(version),
      figures: [
        { value: nodes.length, label: 'pieces of knowledge' },
        { value: edges.length, label: 'links between them' },
        { value: nodes.filter((item: any) => item.last_review).length, label: 'reviewed by a person' },
        { value: nodes.filter((item: any) => ['approved', 'published', 'implemented'].includes(item.status)).length, label: 'approved so far' },
      ],
    }),
  },
};

/** Stops at figures that cannot be right, so that the last good ones stay. */
export function checked(next: ProjectFigures, old?: ProjectFigures): ProjectFigures {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(next.date) || Number.isNaN(Date.parse(next.date))) throw new Error(`"${next.date}" is not a date`);
  for (const { value, label } of next.figures) {
    if (!Number.isInteger(value) || value < 0) throw new Error(`${label}: ${value} is not a count`);
  }
  const [first] = next.figures;
  const before = old?.figures.find(({ label }) => label === first!.label)?.value ?? 0;
  if (!first!.value || first!.value < before / 2) throw new Error(`${first!.label}: went from ${before} to ${first!.value}`);
  return next;
}

/** From GitHub's lists of commits and releases, newest first. */
export function readActivity(repo: string, commits: any[], releases: any[]): Activity {
  const commit = commits.find(({ author, commit }) => author?.type !== 'Bot' && !String(commit.author.name).endsWith('[bot]'));
  if (!commit) throw new Error('no change by a person in the latest commits');
  const changed = day(commit.commit.committer.date);
  const release = releases.find(({ draft, prerelease }) => !draft && !prerelease);
  const result: Activity = { changed };
  if (release) result.release = { name: String(release.name || release.tag_name).trim().replace(/\.$/, ''), date: day(release.published_at), url: String(release.html_url) };
  for (const date of [changed, result.release?.date ?? changed]) if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error(`"${date}" is not a date`);
  if (result.release && !result.release.url.startsWith(`https://github.com/${repo}/releases/`)) throw new Error(`${result.release.url} is not a release of ${repo}`);
  return result;
}
