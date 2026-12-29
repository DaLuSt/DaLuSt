/** Walks a decision tree of the Architecture Knowledge Graph. No page code, so that the tests can try every route. */

export interface Tree {
  start: string;
  nodes: Record<string, { answers: Record<string, { next?: string; outcome?: string }> }>;
}
/** Answer per question. Answers to questions that are no longer on the route are kept, and ignored. */
export type Answers = Record<string, string>;

export interface Route {
  /** The questions on the route, in order. Without an outcome, the last one is still open. */
  questions: string[];
  outcome?: string;
}

export function route(tree: Tree, answers: Answers): Route {
  const questions: string[] = [];
  let id: string | undefined = tree.start;
  while (id) {
    questions.push(id);
    const answer: { next?: string; outcome?: string } | undefined = tree.nodes[id]!.answers[answers[id] ?? ''];
    if (answer?.outcome) return { questions, outcome: answer.outcome };
    id = answer?.next;
  }
  return { questions };
}

/** Every outcome that the given answers still allow. */
export function possible(tree: Tree, answers: Answers, id = tree.start): string[] {
  const all = tree.nodes[id]!.answers;
  const chosen = all[answers[id] ?? ''];
  return (chosen ? [chosen] : Object.values(all)).flatMap(({ next, outcome }) => (next ? possible(tree, answers, next) : [outcome!]));
}

/** What the other answer to each question on the route would lead to. */
export function changes(tree: Tree, answers: Answers): { question: string; answer: string; outcomes: string[] }[] {
  return route(tree, answers).questions.flatMap((question) =>
    Object.keys(tree.nodes[question]!.answers)
      .filter((answer) => answers[question] && answer !== answers[question])
      .map((answer) => ({ question, answer, outcomes: possible(tree, { ...answers, [question]: answer }) })),
  );
}
