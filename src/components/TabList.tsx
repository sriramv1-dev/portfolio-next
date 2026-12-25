import { useRef, type KeyboardEvent, type ReactNode } from 'react';

interface TabListProps<Id extends string> {
  /** Names the group for screen readers. */
  label: string;
  /** Starts the ids that link each tab to its panel. */
  idPrefix: string;
  tabs: readonly { id: Id; content: ReactNode }[];
  selected: Id;
  onSelect: (id: Id) => void;
  isVertical?: boolean;
  className?: string;
}

export const tabId = (idPrefix: string, id: string) => `${idPrefix}-tab-${id}`;
export const panelId = (idPrefix: string, id: string) => `${idPrefix}-panel-${id}`;

/** Props for the panel that belongs to a tab. */
export const panelProps = (idPrefix: string, id: string, selected: string) => ({
  role: 'tabpanel',
  id: panelId(idPrefix, id),
  'aria-labelledby': tabId(idPrefix, id),
  hidden: id !== selected,
});

/** Arrow keys, Home and End move between the tabs. */
export default function TabList<Id extends string>({
  label,
  idPrefix,
  tabs,
  selected,
  onSelect,
  isVertical = false,
  className,
}: TabListProps<Id>) {
  const list = useRef<HTMLDivElement>(null);

  const handleKeyDown = (event: KeyboardEvent) => {
    const current = tabs.findIndex(({ id }) => id === selected);
    const targets: Record<string, number> = {
      [isVertical ? 'ArrowDown' : 'ArrowRight']: (current + 1) % tabs.length,
      [isVertical ? 'ArrowUp' : 'ArrowLeft']: (current - 1 + tabs.length) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    };
    const next = targets[event.key];
    if (next === undefined) return;
    event.preventDefault();
    onSelect(tabs[next].id);
    (list.current?.children[next] as HTMLElement | undefined)?.focus();
  };

  return (
    <div
      ref={list}
      role="tablist"
      aria-label={label}
      aria-orientation={isVertical ? 'vertical' : 'horizontal'}
      className={className}
      onKeyDown={handleKeyDown}
    >
      {tabs.map(({ id, content }) => (
        <button
          key={id}
          type="button"
          role="tab"
          id={tabId(idPrefix, id)}
          aria-controls={panelId(idPrefix, id)}
          aria-selected={id === selected}
          tabIndex={id === selected ? 0 : -1}
          onClick={() => onSelect(id)}
        >
          {content}
        </button>
      ))}
    </div>
  );
}
