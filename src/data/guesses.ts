/** The questions of "Guess first" on the homepage, in this order. Daan approves each question and answer. */
export interface Guess {
  question: string;
  options: string[];
  /** Position of the right answer in `options`, from 0. */
  right: number;
  explanation: string;
  source: { title: string; href: string };
  /** A page on this site with more about it. */
  more: { title: string; href: string };
}

export const guesses: Guess[] = [
  {
    question: 'How much did road deaths in the EU fall between 1999 and 2024?',
    options: ['By 18%', 'By 41%', 'By 64%'],
    right: 2,
    explanation:
      'From 54,757 deaths in 1999 to 19,933 in 2024. Most of that happened before 2013. In the eleven years after that, the number fell by 18%.',
    source: {
      title: 'Eurostat, 27 current Member States',
      href: 'https://ec.europa.eu/eurostat/databrowser/view/tran_sf_roadus/default/table',
    },
    more: { title: 'Vision Zero Monitor', href: '/projects/vision-zero-monitor/' },
  },
  {
    question: 'In which year did the GDPR, the European privacy law, enter into force?',
    options: ['2016', '2018', '2020'],
    right: 0,
    explanation:
      'It entered into force on 24 May 2016, and began to apply two years later, on 25 May 2018. That second date is the one most people remember.',
    source: { title: 'GDPR, article 99', href: 'https://eur-lex.europa.eu/eli/reg/2016/679/oj' },
    more: { title: 'Why the start date of a law is harder to find than you’d think', href: '/insights/start-date-of-a-law/' },
  },
];
