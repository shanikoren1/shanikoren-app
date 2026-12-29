/** The three paths. One source for the home page doors, the scenes and the top navigation. */
export const PATHS = [
  {
    id: "connect",
    href: "/connect",
    label: "How we communicate",
    short: "Communicate",
    what: "A question game for two or more.",
    action: "Start a conversation",
    color: "var(--one)",
  },
  {
    id: "habits",
    href: "/habits",
    label: "How we build habits",
    short: "Build habits",
    what: "Pick two habits for three weeks.",
    action: "Start a habit",
    color: "var(--two)",
  },
  {
    id: "decide",
    href: "/decide",
    label: "How we make decisions",
    short: "Decide",
    what: "Bring a choice, find your clear yes.",
    action: "Make a decision",
    color: "var(--three)",
  },
] as const;

export type PathId = (typeof PATHS)[number]["id"];
