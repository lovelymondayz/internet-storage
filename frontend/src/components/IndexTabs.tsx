import type { CategoryCount } from "../lib/api";

interface Props {
  categories: CategoryCount[];
  total: number | null;
  selected: string;
  /** False while a search or a tag decides what is listed: no tab is in front. */
  active: boolean;
  onSelect: (category: string) => void;
}

/** One tab per category that holds a link, like the guide cards in a drawer. */
export default function IndexTabs({
  categories,
  total,
  selected,
  active,
  onSelect,
}: Props) {
  const tabs = [
    { name: "", label: "All", count: total },
    ...categories
      .filter((c) => c.link_count > 0)
      .map((c) => ({ name: c.name, label: c.name, count: c.link_count })),
  ];

  return (
    <div
      role="group"
      aria-label="Filter by category"
      className="flex gap-1 overflow-x-auto pt-1"
    >
      {tabs.map((tab) => {
        const front = active && tab.name === selected;
        return (
          <button
            key={tab.name}
            type="button"
            aria-pressed={front}
            onClick={() => onSelect(tab.name)}
            className={`index-tab -outline-offset-4 transition-colors duration-fast ${
              front
                ? "index-tab-front focus-visible:outline-white"
                : "index-tab-back hover:bg-border"
            }`}
          >
            {tab.label}
            {tab.count !== null && (
              <span className="font-normal tabular-nums">{tab.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
