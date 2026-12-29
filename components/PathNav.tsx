import { PATHS, type PathId } from "../lib/paths";

/** Header for the three path pages: the way home, and the other two paths one tap away. */
export default function PathNav({ current }: { current: PathId }) {
  return (
    <>
      <div className="door-wash" aria-hidden="true" style={{ "--c": PATHS.find((p) => p.id === current)!.color } as React.CSSProperties} />
      <header className="pathnav">
        <a href="/" className="brand"><img src="/logo-mark.webp" alt="" width={34} height={34} /><span>Become</span></a>
        <nav aria-label="The three paths">
          {PATHS.map((p) => (
            <a key={p.id} href={p.href} aria-current={p.id === current ? "page" : undefined} style={{ "--c": p.color } as React.CSSProperties}>
              {p.short}
            </a>
          ))}
        </nav>
      </header>
    </>
  );
}
