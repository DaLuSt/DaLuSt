/** The page "Words that mean two things", in this order. Daan approves each word. */
export interface Word {
  /** Also the address of the word on the page: /words/#in-force */
  id: string;
  word: string;
  meanings: [string, string];
  /** Where it caused confusion in one of the projects. */
  example: string;
  ask: string;
  /** The article or post on this site that the example comes from. */
  more: { title: string; href: string };
}

export const words: Word[] = [
  {
    id: 'verified',
    word: 'Verified',
    meanings: ['The link works', 'Someone read the source, and it says this'],
    example:
      'A script looked up the quotes in 445 entries of the Data Initiatives Atlas, all marked as verified. In 89 of them, the sources could be read, but a quoted passage wasn’t on the page.',
    ask: 'Which passage did you read, and when?',
    more: { title: 'What counts as “verified” when an AI agent reads your sources?', href: '/insights/what-counts-as-verified/' },
  },
  {
    id: 'in-force',
    word: 'In force',
    meanings: ['The law exists and is valid', 'You already have to follow all of its rules'],
    example:
      'The European AI Act has been in force since 1 August 2024. Its rules for high-risk AI only start to apply in December 2027 and August 2028.',
    ask: 'Which rules apply to me, and from what date?',
    more: { title: 'Why the start date of a law is harder to find than you’d think', href: '/insights/start-date-of-a-law/' },
  },
  {
    id: 'signed',
    word: 'Signed',
    meanings: ['We support this', 'We are bound by this'],
    example:
      'Cameroon signed the African Union’s data protection treaty in 2021. By February 2026 it had not ratified it, so the Atlas doesn’t list the treaty as applying there.',
    ask: 'Has it also been ratified?',
    more: { title: 'Africa’s own data protection treaty', href: '/posts/africas-own-data-protection-treaty/' },
  },
  {
    id: 'zero',
    word: 'Zero',
    meanings: ['We counted, and there were none', 'We don’t know'],
    example:
      'Three people died on the road in Liechtenstein in 2024. Eurostat records how all three were travelling as “unknown”. Write down zero pedestrians, and you claim something that nobody can tell from the data.',
    ask: 'Did someone count this?',
    more: { title: 'Why missing road safety data stays missing', href: '/insights/missing-road-safety-data/' },
  },
  {
    id: 'up-to-date',
    word: 'Up to date',
    meanings: ['We checked it recently', 'It shows how things are now'],
    example:
      'On 22 November 2026, the Dutch legislation database still said that the repeal of the Archives Act 1995 had no date. The official gazette had published that date on 9 November.',
    ask: 'How far can this source be behind?',
    more: { title: 'I trusted the mirror instead of the window', href: '/posts/i-trusted-the-mirror-instead-of-the-window/' },
  },
];
