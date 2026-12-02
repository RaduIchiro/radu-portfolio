import { useEffect, useRef, useState, type RefObject } from "react";
import { useReducedMotion } from "../hooks/useMediaQuery";
import { usePrefs } from "../hooks/usePrefs";
import { cx } from "../lib/css";
import { AppIcon, Cursor } from "./Objects";
import styles from "./DeskDemo.module.css";

/**
 * A little scene played in a loop on the home desk, as if someone were using it: the mouse
 * double-clicks a folder (a small window opens, then closes), drags across the name to select it
 * again, clicks the Nagoya clock, picks an item in the right-click menu (the menu closes, then a
 * right-click opens it again) and drags a folder away before it slides back. Every change undoes
 * itself. Only transform and opacity move; it waits while the desk is off screen or paused, and it
 * does not run at all with "reduce motion".
 *
 * Targets are found by data attributes set in Hero.tsx and WorldClock.tsx: data-folder,
 * data-demo="clock|widget|menu", data-selection (Selection.tsx).
 */

type Kind = "experience" | "education";
interface Pt {
  x: number;
  y: number;
}

const EASE = "cubic-bezier(0.45, 0, 0.25, 1)";
const CLICK = styles.click ?? "";
const RIPPLE = styles.ripple ?? "";
const HELD = styles.held ?? "";
const CANCELLED = Symbol("cancelled");

/** Restart a CSS animation class on an element (so a second click plays again). */
function replay(el: Element | null, cls: string) {
  if (!el) return;
  el.classList.remove(cls);
  void (el as HTMLElement).offsetWidth;
  el.classList.add(cls);
}

interface Props {
  deskRef: RefObject<HTMLElement>;
  /** The desk is on screen and animations are not paused */
  active: boolean;
}

export function DeskDemo({ deskRef, active }: Props) {
  const { t } = usePrefs();
  const reduced = useReducedMotion();
  const activeRef = useRef(active);
  activeRef.current = active;
  const cursorRef = useRef<HTMLSpanElement>(null);
  const pressRef = useRef<HTMLSpanElement>(null);
  const ringRef = useRef<HTMLSpanElement>(null);
  const peekRef = useRef<HTMLDivElement>(null);
  const toastRef = useRef<HTMLSpanElement>(null);
  const [peek, setPeek] = useState<Kind>("experience");

  useEffect(() => {
    const desk = deskRef.current;
    const cursor = cursorRef.current;
    if (reduced || !desk || !cursor) return;
    let cancelled = false;
    const touched = new Set<HTMLElement>();
    const $ = <T extends HTMLElement = HTMLElement>(sel: string) => desk.querySelector<T>(sel);
    const visible = (el: HTMLElement | null): el is HTMLElement => !!el && el.offsetParent !== null && el.getBoundingClientRect().width > 0;
    const mark = (el: HTMLElement) => (touched.add(el), el);

    /** Wait, counting only the time the desk is visible and not paused. */
    const wait = async (ms: number) => {
      let left = ms;
      while (left > 0) {
        if (cancelled) throw CANCELLED;
        await new Promise((r) => setTimeout(r, 50));
        if (activeRef.current) left -= 50;
      }
      if (cancelled) throw CANCELLED;
    };
    /** Point inside an element, relative to the desk */
    const pt = (el: HTMLElement, fx = 0.5, fy = 0.5): Pt => {
      const d = desk.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      return { x: Math.round(r.left - d.left + r.width * fx), y: Math.round(r.top - d.top + r.height * fy) };
    };
    const moveTo = async (p: Pt, ms: number, ease = EASE) => {
      cursor.style.transition = `transform ${ms}ms ${ease}, opacity 0.4s`;
      cursor.style.transform = `translate(${p.x}px, ${p.y}px)`;
      await wait(ms);
    };
    const click = () => {
      replay(pressRef.current, CLICK);
      replay(ringRef.current, RIPPLE);
    };
    const dblClick = async () => {
      click();
      await wait(170);
      click();
    };
    const hold = (on: boolean) => pressRef.current?.classList.toggle(HELD, on);

    /* ---------- the scenes ---------- */

    const openFolder = async (id: Kind) => {
      const folder = $(`[data-folder="${id}"]`);
      if (!visible(folder)) return;
      const p = pt(folder, 0.5, 0.35);
      await moveTo(p, 1000);
      await wait(250);
      await dblClick();
      mark(folder).dataset.selected = "";
      await wait(180);
      /* the little window opens from the folder, towards the middle of the desk */
      const peekEl = peekRef.current;
      if (peekEl) {
        setPeek(id);
        const W = peekEl.offsetWidth || 230;
        const H = peekEl.offsetHeight || 160;
        const right = p.x > desk.clientWidth / 2;
        const below = p.y + H + 20 < desk.clientHeight;
        peekEl.style.left = `${right ? p.x - W - 12 : p.x + 12}px`;
        peekEl.style.top = `${below ? p.y + 12 : p.y - H - 12}px`;
        peekEl.style.transformOrigin = `${right ? "100%" : "0"} ${below ? "0" : "100%"}`;
        peekEl.dataset.open = "";
      }
      await moveTo({ x: p.x + (p.x > desk.clientWidth / 2 ? -60 : 60), y: p.y + 70 }, 900);
      await wait(1100);
      delete peekEl?.dataset.open;
      delete folder.dataset.selected;
      await wait(500);
    };

    const dragTitle = async () => {
      const sel = $("[data-selection]");
      if (!visible(sel)) return;
      await moveTo(pt(sel, 0, 0.55), 1000);
      await wait(200);
      hold(true);
      mark(sel).dataset.demo = "clear";
      await wait(150);
      sel.style.setProperty("--drag", "900ms");
      sel.dataset.demo = "drag";
      await moveTo(pt(sel, 1, 0.6), 900, "linear");
      hold(false);
      await wait(400);
      delete sel.dataset.demo;
      await wait(300);
    };

    const clickClock = async () => {
      const clock = $('[data-demo="clock"]');
      const toast = toastRef.current;
      if (!visible(clock)) return;
      const p = pt(clock, 0.5, 0.35);
      await moveTo(p, 900);
      await wait(200);
      click();
      mark(clock).dataset.selected = "";
      await wait(250);
      if (toast) {
        toast.textContent = clock.innerText.replace(/\s+/g, " ").trim();
        toast.style.left = `${p.x + 18}px`;
        toast.style.top = `${p.y - 44}px`;
        toast.dataset.show = "";
      }
      await wait(1300);
      delete toast?.dataset.show;
      delete clock.dataset.selected;
      await wait(300);
    };

    const useMenu = async () => {
      const menu = $('[data-demo="menu"]');
      const widget = $('[data-demo="widget"]');
      if (!visible(menu) || !widget) return;
      const items = [...menu.querySelectorAll<HTMLElement>("a")];
      mark(menu);
      for (const [i, item] of items.entries()) {
        await moveTo(pt(item, 0.55, 0.55), i === 0 ? 900 : 380);
        menu.dataset.hot = String(i);
        await wait(260);
      }
      const chosen = items[items.length - 1];
      click();
      if (chosen) mark(chosen).dataset.flash = "";
      await wait(480);
      if (chosen) delete chosen.dataset.flash;
      menu.style.transition = "opacity 0.2s, transform 0.2s";
      menu.dataset.closed = "";
      await wait(700);
      /* right-click on the widget: the menu opens again */
      await moveTo(pt(widget, 0.8, 0.6), 800);
      await wait(250);
      click();
      delete menu.dataset.hot;
      delete menu.dataset.closed;
      await wait(1100);
    };

    const dragFolder = async (id: string) => {
      const folder = $(`[data-folder="${id}"]`);
      if (!visible(folder)) return;
      const p = pt(folder, 0.5, 0.35);
      await moveTo(p, 1000);
      await wait(200);
      hold(true);
      mark(folder).dataset.selected = "";
      const dx = p.x - 160 > 30 ? -160 : 160;
      const dy = p.y - 110 > 30 ? -110 : 110;
      folder.style.transition = `transform 950ms ${EASE}`;
      folder.style.transform = `translate(${dx}px, ${dy}px) rotate(-4deg)`;
      await moveTo({ x: p.x + dx, y: p.y + dy }, 950);
      hold(false);
      folder.style.transform = `translate(${dx}px, ${dy}px)`;
      await wait(1000);
      /* the folder slides back to its place */
      delete folder.dataset.selected;
      folder.style.transition = "transform 700ms cubic-bezier(0.3, 0.7, 0.2, 1)";
      folder.style.transform = "";
      await moveTo({ x: p.x + dx / 2, y: p.y + dy - 40 }, 700);
      await wait(300);
    };

    /** Put back everything the scene may have changed */
    const restore = () => {
      touched.forEach((el) => {
        ["selected", "demo", "hot", "closed", "flash"].forEach((k) => delete el.dataset[k]);
        el.style.transform = "";
        el.style.transition = "";
      });
      delete peekRef.current?.dataset.open;
      delete toastRef.current?.dataset.show;
      hold(false);
    };

    const run = async () => {
      const d = desk.getBoundingClientRect();
      cursor.style.transform = `translate(${Math.round(d.width * 0.62)}px, ${Math.round(d.height * 0.55)}px)`;
      await wait(1800);
      cursor.style.opacity = "1";
      for (;;) {
        await openFolder("experience");
        await dragTitle();
        await clickClock();
        await useMenu();
        await dragFolder("skills");
        await openFolder("education");
        await wait(400);
      }
    };
    run().catch((e) => {
      if (e !== CANCELLED) throw e;
    });
    return () => {
      cancelled = true;
      restore();
    };
  }, [deskRef, reduced]);

  if (reduced) return null;

  /* small previews built from the real content */
  const files = t.experience.items;
  const cities = t.education.cities;
  return (
    <>
      <div ref={peekRef} className={styles.peek} aria-hidden="true">
        <div className={styles.peekBar}>
          <span className={styles.dots}>
            <i />
            <i />
            <i />
          </span>
          <AppIcon id={peek} className={styles.peekIcon} />
          <span>{peek === "experience" ? t.experience.file : t.education.file}</span>
        </div>
        {peek === "experience" ? (
          <ul className={styles.mini}>
            {files.map((f) => (
              <li key={f.file}>
                <span>{f.file}</span>
              </li>
            ))}
          </ul>
        ) : (
          <svg className={styles.route} viewBox="0 0 200 76">
            <path d="M24 48 Q60 14 96 40 Q140 6 176 34" className={styles.routeLine} />
            {[
              [24, 48],
              [96, 40],
              [176, 34]
            ].map(([x, y], i) => (
              <g key={i}>
                <circle cx={x} cy={y} r="4" className={styles.routeDot} />
                <text x={x} y={(y ?? 0) + 20} textAnchor="middle" className={styles.routeText}>
                  {cities[i]}
                </text>
              </g>
            ))}
          </svg>
        )}
      </div>
      <span ref={toastRef} className={styles.toast} aria-hidden="true" />
      <span ref={cursorRef} className={styles.mover} aria-hidden="true">
        <span ref={ringRef} className={styles.ring} />
        <span ref={pressRef} className={styles.press}>
          <Cursor className={cx(styles.cursor)} />
        </span>
      </span>
    </>
  );
}
