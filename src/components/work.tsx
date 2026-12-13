import data from "../../data/projects.json";

type Project = (typeof data.projects)[number];

const STATUS_LABEL: Record<string, string> = {
  live: "live",
  active: "active",
  "in-development": "in development",
  "building-in-public": "building in public",
  completed: "completed",
};

function Card({ p, index }: { p: Project; index: number }) {
  const v = p.visual;
  const isPlaceholder = v.type === "placeholder";
  const body = (
    <>
      <div className="proj-media">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={v.src}
          alt={v.alt}
          width={v.width}
          height={v.height}
          loading={index < 2 ? "eager" : "lazy"}
          decoding="async"
        />
        {isPlaceholder && (
          <span className="proj-badge" title={"reason" in v ? v.reason : undefined}>
            visual pending
          </span>
        )}
      </div>
      <div className="proj-body">
        <div className="proj-head">
          <h3>{p.name}</h3>
          <span className={`proj-status s-${p.status}`}>
            {STATUS_LABEL[p.status] ?? p.status}
          </span>
        </div>
        <p>{p.pitch}</p>
        {isPlaceholder && "reason" in v && (
          <p className="proj-reason">{v.reason}</p>
        )}
        <div className="tags">
          {p.stack.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
      </div>
    </>
  );

  return p.url ? (
    <a
      className="proj proj-link"
      href={p.url}
      target="_blank"
      rel="noopener noreferrer"
    >
      {body}
    </a>
  ) : (
    <article className="proj">{body}</article>
  );
}

export function Work() {
  return (
    <section className="sect" id="work">
      <div className="sec-title">selected work</div>
      <div className="proj-grid">
        {data.projects.map((p, i) => (
          <Card key={p.id} p={p} index={i} />
        ))}
      </div>
    </section>
  );
}
