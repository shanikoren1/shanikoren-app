/** The three paths. One source for the home page doors, the scenes and the top navigation. */
export const PATHS = [
  {
    id: "connect",
    href: "/connect",
    label: "How we communicate",
    short: "Communicate",
    what: "A question game to play with the people around you.",
    action: "Start a conversation",
    color: "#FF6F91",
  },
  {
    id: "habits",
    href: "/habits",
    label: "How we build habits",
    short: "Build habits",
    what: "Pick two habits and keep them for three weeks.",
    action: "Start a habit",
    color: "#FF8A1F",
  },
  {
    id: "decide",
    href: "/decide",
    label: "How we make decisions",
    short: "Decide",
    what: "Bring a real choice and find your clear yes.",
    action: "Make a decision",
    color: "#FFC24D",
  },
] as const;

export type PathId = (typeof PATHS)[number]["id"];
