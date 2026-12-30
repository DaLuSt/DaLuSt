/** The page "Follow one law". Daan approved this text; every step has a source that says so. */
export interface Link {
  label: string;
  href: string;
}

export interface Stop {
  /** YYYY-MM-DD */
  date: string;
  place?: string;
  title: string;
  text: string;
  sources: Link[];
}

/** The last day for national laws. From the first stop after it, the line on the page has another colour. */
export const deadline = '2024-10-17';

export const intro = {
  question: 'How long does it take before a European plan becomes a rule you have to follow?',
  text: 'I followed one Dutch law from start to finish: the Cyberbeveiligingswet, or Cbw. It has to keep hospitals, energy companies and other vital organisations safe from cyberattacks.',
};

const eurLex = 'https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:';
const gazette = 'https://zoek.officielebekendmakingen.nl/';
const lexScope = 'https://dalust.github.io/LexScope/en/dossier/';

export const stops: Stop[] = [
  {
    date: '2020-12-16',
    place: 'Brussels',
    title: 'A plan',
    text: 'The European Commission proposes new rules for cybersecurity, called NIS2.',
    sources: [{ label: 'The proposal', href: `${eurLex}52020PC0823` }],
  },
  {
    date: '2022-09-27',
    place: 'The Hague',
    title: 'Hurry up',
    text: 'The House of Representatives asks the government to hurry, so that hospitals are ready in time. NIS2 itself isn’t even signed yet.',
    sources: [
      { label: 'The motion, proposed on 14 September (in Dutch)', href: `${gazette}kst-35824-41.html` },
      {
        label: 'The vote, in the House’s open data',
        href: 'https://gegevensmagazijn.tweedekamer.nl/OData/v4/2.0/Zaak?$filter=Nummer%20eq%20%272022Z16999%27&$expand=Besluit',
      },
    ],
  },
  {
    date: '2022-12-14',
    place: 'Brussels',
    title: 'Signed',
    text: 'NIS2 is a directive: each country has to turn it into a law of its own. The deadline is 17 October 2024.',
    sources: [{ label: 'The directive', href: 'https://eur-lex.europa.eu/eli/dir/2022/2555/oj/eng' }],
  },
  {
    date: '2024-01-31',
    place: 'The Hague',
    title: '“More time than expected”',
    text: 'The minister tells parliament that the Netherlands won’t make the deadline. It is still more than eight months away.',
    sources: [{ label: 'The first letter (in Dutch)', href: `${gazette}kst-22112-3868.html` }],
  },
  {
    date: '2024-10-16',
    place: 'The Hague',
    title: 'One day to go',
    text: 'A second letter explains what being late means. The new plan: the law starts in the third quarter of 2025.',
    sources: [{ label: 'The second letter (in Dutch)', href: `${gazette}kst-22112-3968.html` }],
  },
  {
    date: '2025-06-02',
    place: 'The Hague',
    title: 'The bill arrives',
    text: 'The House of Representatives receives it, seven and a half months after the deadline.',
    sources: [{ label: 'The bill in LexScope', href: `${lexScope}nl-36764.html` }],
  },
  {
    date: '2026-01-20',
    place: 'Brussels',
    title: 'The rules move',
    text: 'The Commission proposes to change NIS2. The Dutch law based on it doesn’t exist yet.',
    sources: [{ label: 'The proposed change', href: `${eurLex}52026PC0013` }],
  },
  {
    date: '2026-07-07',
    place: 'The Hague',
    title: 'Yes',
    text: 'The Senate adopts the law. The House did so in April.',
    sources: [{ label: 'The Senate’s page about the bill (in Dutch)', href: 'https://www.eerstekamer.nl/wetsvoorstel/36764_cyberbeveiligingswet' }],
  },
  {
    date: '2026-07-08',
    title: 'Two cities, one day',
    text: 'In The Hague, the law is signed. In Brussels, the Commission decides to take the Netherlands to court, because it is late.',
    sources: [
      { label: 'The signed law (in Dutch)', href: `${gazette}stb-2026-187.html` },
      {
        label: 'The Commission’s press release',
        href: 'https://digital-strategy.ec.europa.eu/en/news/commission-refers-ireland-spain-france-and-netherlands-court-justice-failing-transpose-rules',
      },
    ],
  },
  {
    date: '2026-08-15',
    title: 'It applies',
    text: 'Five years and eight months after the plan, and 22 months after the deadline.',
    sources: [{ label: 'The timeline in LexScope', href: `${lexScope}nl-36764.html` }],
  },
];

export const court = {
  title: 'What happened in court?',
  text: 'By 30 December 2026, the EU had published cases against France, Ireland and Spain about this. I found none against the Netherlands.',
  sources: [
    { label: 'France', href: `${eurLex}62026CN1089` },
    { label: 'Ireland', href: `${eurLex}62026CN1076` },
    { label: 'Spain', href: `${eurLex}62026CN1080` },
  ],
};

export const neverArrived = {
  title: 'And some laws never arrive',
  text: 'In September 2018, the Commission proposed to stop changing the clocks. The European Parliament agreed in March 2019, and wanted the last change in 2021. The countries still haven’t taken a position together. So on 28 March 2027, the clocks go forward again.',
  sources: [
    { label: 'The Commission about summertime', href: 'https://transport.ec.europa.eu/transport-themes/summertime_en' },
    { label: 'The proposal in LexScope', href: `${lexScope}eu-2018-0332-cod.html` },
  ],
};

export const closing = 'A law has many dates. If someone tells you that a rule is coming, ask which step it has reached.';
