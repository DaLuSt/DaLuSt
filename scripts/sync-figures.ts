/**
 * Refreshes the figures on the project pages, src/data/figures.json: `npm run sync-figures`.
 * .github/workflows/posts.yml runs it with --weekly, which does nothing until the last time is a week ago.
 * If a project cannot be read, or its figures look wrong, the old ones stay. The page shows of which day they are.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { checked, sources, type ProjectFigures } from './figures.ts';

const file = fileURLToPath(new URL('../src/data/figures.json', import.meta.url));
const { refreshed, projects } = JSON.parse(readFileSync(file, 'utf8')) as { refreshed: string; projects: Record<string, ProjectFigures> };
const today = new Date().toISOString().slice(0, 10);

if (process.argv.includes('--weekly') && Date.parse(today) - Date.parse(refreshed) < 7 * 86_400_000) {
  console.log(`The figures were refreshed on ${refreshed}, less than a week ago`);
} else {
  const results = await Promise.allSettled(
    Object.entries(sources).map(async ([project, { urls, read }]) => {
      const data = await Promise.all(
        urls.map(async (url) => {
          const response = await fetch(url, { signal: AbortSignal.timeout(60_000) });
          if (!response.ok) throw new Error(`${url} answered ${response.status}`);
          return response.json();
        }),
      );
      projects[project] = checked(read(...data), projects[project]);
    }),
  );
  results.forEach((result, index) => {
    const project = Object.keys(sources)[index]!;
    if (result.status === 'rejected') console.log(`::warning::The figures of ${project} stay as they were. ${result.reason}`);
    else console.log(`${project}, ${projects[project]!.date}: ${projects[project]!.figures.map(({ value, label }) => `${value} ${label}`).join(', ')}`);
  });
  if (results.some(({ status }) => status === 'fulfilled')) writeFileSync(file, `${JSON.stringify({ refreshed: today, projects }, null, 2)}\n`);
}
