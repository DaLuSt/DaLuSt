interface Categorised {
  slug: string;
  categories: string[];
}

/** Other items that share a category, most shared categories first. Equal items keep their order. */
export function relatedProjects<Item extends Categorised>(current: Item, all: Item[], limit = 2): Item[] {
  const shared = (item: Item) => item.categories.filter((category) => current.categories.includes(category)).length;
  return all
    .filter((item) => item.slug !== current.slug && shared(item) > 0)
    .sort((a, b) => shared(b) - shared(a))
    .slice(0, limit);
}
