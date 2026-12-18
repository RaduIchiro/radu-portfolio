import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import type { Skill, SkillGroup } from "../content";
import { usePrefs } from "../hooks/usePrefs";
import { SPRING } from "../lib/motion";
import { AppWindow } from "./AppWindow";
import { ChevronIcon } from "./Icons";
import { cx } from "../lib/css";
import styles from "./Skills.module.css";

type Pick = { g: number; i: number };

/** The page of one skill: big badge, name, where it comes from, paragraphs and links. */
function SkillPage({ group, skill, labels }: { group: SkillGroup; skill: Skill; labels: { seeAlso: string } }) {
  return (
    <>
      <div className={styles.hero}>
        <span className={styles.badge} style={{ background: `var(--hl-${group.ink})` }} aria-hidden="true">
          {skill.name.charAt(0)}
        </span>
        <div>
          <p className={styles.kicker}>{group.title}</p>
          <h3 className={styles.title} id="skill-page-title" tabIndex={-1}>
            {skill.name}
          </h3>
          {skill.note && <span className={styles.chip}>{skill.note}</span>}
        </div>
      </div>
      <div className={styles.card}>
        {skill.about.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
      {skill.links && skill.links.length > 0 && (
        <>
          <h4 className={styles.subhead}>{labels.seeAlso}</h4>
          <ul className={styles.links}>
            {skill.links.map((l) => (
              <li key={l.href + l.label}>
                <a href={l.href} {...(l.href.startsWith("#") ? {} : { target: "_blank", rel: "noopener" })}>
                  {l.label}
                  <ChevronIcon className={styles.linkChev} />
                </a>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}

/**
 * Skills, as a constellation: each group is a glass panel where the skills are glowing nodes on a
 * ring, linked to the group's hub and to each other like the globe's network; hovering a node lights
 * it and its links. Under 1024 px it becomes a wrapped grid of chips.
 * Hovering a skill (with a mouse) shows a small preview of its page; clicking it opens the page,
 * which grows out of the row that was clicked and shrinks back into it when closed.
 */
export function Skills() {
  const { t } = usePrefs();
  const groups = t.skills.groups;
  const [lit, setLit] = useState<string | null>(null);
  const [open, setOpen] = useState<Pick | null>(null);
  const [peek, setPeek] = useState<(Pick & { x: number; y: number; below: boolean }) | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const groupsRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef(new Map<string, HTMLButtonElement>());
  const peekTimer = useRef(0);
  const closing = useRef(false);
  const returnTo = useRef<HTMLButtonElement | null>(null);

  const key = (p: Pick) => `${p.g}-${p.i}`;
  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  /* where a row sits, as a transform that maps the page onto it */
  const toRow = (p: Pick) => {
    const row = rowRefs.current.get(key(p))?.getBoundingClientRect();
    const page = pageRef.current?.getBoundingClientRect();
    if (!row || !page || !page.width || !page.height) return null;
    return `translate(${row.left - page.left}px, ${row.top - page.top}px) scale(${row.width / page.width}, ${row.height / page.height})`;
  };

  const openSkill = (p: Pick) => {
    window.clearTimeout(peekTimer.current);
    setPeek(null);
    setOpen(p);
  };

  /* the list behind an open page can't be reached with the keyboard */
  useEffect(() => {
    const list = groupsRef.current;
    if (!list) return;
    list.inert = !!open;
    if (open) return;
    list.style.height = "";
    list.style.overflow = "";
    /* once the page is closed, the row that opened it gets the focus back */
    if (returnTo.current) {
      returnTo.current.focus({ preventScroll: true });
      returnTo.current.scrollIntoView({ block: "nearest", behavior: "instant" });
      returnTo.current = null;
    }
  }, [open]);

  /* opening: the page grows out of the row, then its content fades in */
  useLayoutEffect(() => {
    const page = pageRef.current;
    if (!open || !page) return;
    /* the page is as tall as its content (at least a comfortable height), and is brought into view */
    const list = groupsRef.current;
    const inner0 = page.querySelector<HTMLElement>("[data-inner]");
    if (list && inner0) {
      list.style.height = `${Math.max(inner0.offsetHeight + 20, Math.min(list.offsetHeight, window.innerWidth < 600 ? 0 : 560))}px`;
      list.style.overflow = "hidden";
    }
    const top = stageRef.current?.getBoundingClientRect().top ?? 0;
    if (top < 60) window.scrollBy({ top: top - 90, behavior: "instant" });
    page.querySelector<HTMLElement>("#skill-page-title")?.focus({ preventScroll: true });
    if (reduced()) {
      page.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200 });
      return;
    }
    const from = toRow(open);
    if (from)
      page.animate(
        [
          { transform: from, opacity: 0.4 },
          { transform: "none", opacity: 1 },
        ],
        { duration: 620, easing: SPRING },
      );
    const inner = page.querySelector<HTMLElement>("[data-inner]");
    inner?.animate(
      [
        { opacity: 0, transform: "translateY(10px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 420, delay: 160, easing: SPRING, fill: "backwards" },
    );
  }, [open]);

  /* closing: the page shrinks back into its row, and the row gets the focus back */
  const close = () => {
    const page = pageRef.current;
    const current = open;
    if (!current || closing.current) return;
    const done = () => {
      closing.current = false;
      returnTo.current = rowRefs.current.get(key(current)) ?? null;
      setOpen(null);
    };
    const to = page && !reduced() ? toRow(current) : null;
    if (!page || !to) return done();
    closing.current = true;
    page.querySelector<HTMLElement>("[data-inner]")?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: "forwards" });
    page.animate(
      [
        { transform: "none", opacity: 1 },
        { transform: to, opacity: 0.3 },
      ],
      { duration: 420, easing: SPRING, fill: "forwards" },
    ).onfinish = done;
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  useEffect(() => () => window.clearTimeout(peekTimer.current), []);

  /* hover preview, with a mouse only: shown after a short pause on a row */
  const hover = (p: Pick, e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== "mouse" || open) return;
    const row = e.currentTarget.getBoundingClientRect();
    const stage = stageRef.current?.getBoundingClientRect();
    if (!stage) return;
    window.clearTimeout(peekTimer.current);
    peekTimer.current = window.setTimeout(() => {
      const below = row.top - stage.top < 150;
      setPeek({ ...p, x: row.left - stage.left + 12, y: (below ? row.bottom : row.top) - stage.top, below });
    }, 380);
  };
  const leave = () => {
    window.clearTimeout(peekTimer.current);
    setPeek(null);
  };

  const openGroup = open ? groups[open.g] : undefined;
  const openSkillData = open ? openGroup?.items[open.i] : undefined;
  const peekSkill = peek ? groups[peek.g]?.items[peek.i] : undefined;

  return (
    <AppWindow id="skills" intro={t.skills.intro} align="left">
      <div ref={stageRef} className={styles.stage} data-open={open ? "" : undefined}>
        <div ref={groupsRef} className={styles.groups} aria-hidden={open ? true : undefined}>
          {groups.map((g, gi) => {
            const n = g.items.length;
            /* languages: glass chips with the level, not a constellation */
            const chips = gi === 0;
            /* nodes on a ring around the group's hub; links to the hub and to the next node */
            const pos = g.items.map((_, si) => {
              const a = -Math.PI / 2 + (si / n) * Math.PI * 2 + (gi % 2 ? Math.PI / n : 0);
              return { x: 50 + Math.cos(a) * 36, y: 50 + Math.sin(a) * 33 };
            });
            const litHere = lit?.startsWith(`${gi}-`) ? Number(lit.split("-")[1]) : -1;
            return (
              <section
                key={g.title}
                id={`skills-group-${gi}`}
                className={cx("glass", styles.group, chips && styles.chips)}
                data-reveal=""
                style={{ "--rd": `${gi * 80}ms` } as CSSProperties}
                aria-labelledby={`skills-group-${gi}-title`}
              >
                <h3 id={`skills-group-${gi}-title`} className={styles.head}>
                  {g.title}
                </h3>
                <div className={styles.sky}>
                  <svg className={styles.wires} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                    {pos.map((p, si) => {
                      const q = pos[(si + 1) % n]!;
                      return (
                        <g key={si}>
                          <line x1="50" y1="50" x2={p.x} y2={p.y} className={cx(styles.spoke, litHere === si && styles.lit)} />
                          {n > 2 && <line x1={p.x} y1={p.y} x2={q.x} y2={q.y} className={cx(styles.ring, (litHere === si || litHere === (si + 1) % n) && styles.lit)} />}
                        </g>
                      );
                    })}
                  </svg>
                  <span className={styles.hub} aria-hidden="true" />
                  <ul className={styles.list}>
                    {g.items.map((s, si) => (
                      <li key={s.name} className={styles.nodeItem} style={{ "--x": `${pos[si]!.x}%`, "--y": `${pos[si]!.y}%` } as CSSProperties}>
                        <button
                          type="button"
                          ref={(el) => {
                            if (el) rowRefs.current.set(key({ g: gi, i: si }), el);
                          }}
                          className={cx(styles.node, litHere === si && styles.nodeLit)}
                          aria-expanded={open?.g === gi && open.i === si}
                          aria-controls="skill-page"
                          onClick={() => openSkill({ g: gi, i: si })}
                          onPointerEnter={(e) => {
                            setLit(`${gi}-${si}`);
                            hover({ g: gi, i: si }, e);
                          }}
                          onPointerLeave={() => {
                            setLit(null);
                            leave();
                          }}
                          onFocus={() => setLit(`${gi}-${si}`)}
                          onBlur={() => setLit(null)}
                        >
                          <span className={styles.star} aria-hidden="true" />
                          <span className={styles.name}>{s.name}</span>
                          {s.note && <span className={styles.note}>{s.note}</span>}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
            );
          })}
        </div>

        {peek && peekSkill && (
          <div className={styles.peek} data-below={peek.below ? "" : undefined} style={{ left: peek.x, top: peek.y }} aria-hidden="true">
            <p className={styles.peekName}>
              {peekSkill.name}
              {peekSkill.note && <span> · {peekSkill.note}</span>}
            </p>
            <p className={styles.peekText}>{peekSkill.about[0]}</p>
            <p className={styles.peekMore}>{t.skills.more}</p>
          </div>
        )}

        {open && openGroup && openSkillData && (
          <div ref={pageRef} id="skill-page" className={cx("glass", styles.page)} role="region" aria-labelledby="skill-page-title">
            <div data-inner="">
              <button type="button" className={styles.back} onClick={close}>
                <ChevronIcon className={styles.backChev} />
                {t.skills.back}
              </button>
              <SkillPage group={openGroup} skill={openSkillData} labels={{ seeAlso: t.skills.seeAlso }} />
            </div>
          </div>
        )}
      </div>
    </AppWindow>
  );
}
