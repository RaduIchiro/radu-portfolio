import { TOUR } from "../data/places";
import { angle, bezier, dot, slerp, type V3 } from "./vec";

/**
 * The guided tour of the globe, as a small state machine on one clock:
 *   holding(stop) → flying(to) → holding(next) …   and   userControl (after a drag)
 * A stop is a place (index into the places list) or "overview". In "tour" mode the stops follow the
 * route, then the overview, then start again; with a fixed target (a section asking for a place, or
 * the overview) the camera flies there and stays. The camera is a direction (the point of the
 * globe facing the viewer) and a distance (1 = overview, smaller = closer).
 */
export type Stop = number | "overview";
export type Mode = "tour" | Stop;
export interface Cam {
  c: V3;
  z: number;
}
export interface TourFrame {
  cam: Cam;
  /** the stop being held (its label opens), or null while moving */
  holding: Stop | null;
  /** route leg flown right now and how far along (for the light pulse on the arc) */
  leg: { k: number; t: number } | null;
  /** the whole route is lit (overview) */
  routeLit: boolean;
  user: boolean;
}

type State =
  | { k: "hold"; stop: Stop; since: number }
  | { k: "fly"; from: Cam; fromStop: Stop | null; to: Stop; t0: number; dur: number; hop: number }
  | { k: "user"; idle: number; dragging: boolean };

const ease = bezier(0.65, 0, 0.35, 1);

export function createGlobeTour(opts: { cities: V3[]; route: number[]; overview: V3; phone: boolean }) {
  const { cities, route, overview } = opts;
  const seq: Stop[] = [...route, "overview"];
  const camOf = (s: Stop): Cam => (s === "overview" ? { c: overview, z: TOUR.zoomOverview } : { c: cities[s] ?? overview, z: TOUR.zoomCity });
  let mode: Mode = "tour";
  let cam: Cam = camOf("overview");
  let state: State = { k: "hold", stop: "overview", since: 0 };
  let now = 0;

  const fly = (to: Stop) => {
    const target = camOf(to);
    const d = angle(cam.c, target.c);
    const fromStop = state.k === "hold" ? state.stop : null;
    const dur = (opts.phone ? TOUR.flightPhone : TOUR.flight) * (0.55 + 0.45 * Math.min(1, d / 1.2));
    state = { k: "fly", from: { c: cam.c, z: cam.z }, fromStop, to, t0: now, dur, hop: TOUR.hop * Math.min(1, d / 0.8) };
  };
  const nearest = (): Stop => {
    let best: Stop = "overview";
    let bd = dot(cam.c, overview) + 0.15;
    route.forEach((i) => {
      const d = dot(cam.c, cities[i]!);
      if (d > bd) {
        bd = d;
        best = i;
      }
    });
    return best;
  };
  const target = (): Stop | null => (mode === "tour" ? null : mode);

  return {
    setMode(m: Mode) {
      if (m === mode) return;
      mode = m;
      const t = target();
      if (t === null || state.k === "user") return;
      if ((state.k === "hold" && state.stop !== t) || (state.k === "fly" && state.to !== t)) fly(t);
    },
    /** fly straight to a stop (a marker click, the name changing language); the tour carries on from there */
    jump(s: Stop) {
      if (mode !== "tour" && mode !== s) return;
      if (state.k === "hold" && state.stop === s) {
        state.since = now;
        return;
      }
      fly(s);
    },
    grab() {
      state = { k: "user", idle: now, dragging: true };
    },
    /** while dragging, the engine moves the camera itself */
    setCam(c: V3) {
      cam = { c, z: cam.z };
    },
    release() {
      if (state.k === "user") state = { k: "user", idle: now, dragging: false };
    },
    /** reduced motion: land at once instead of flying */
    snap() {
      if (state.k === "fly") {
        state = { k: "hold", stop: state.to, since: now };
        cam = camOf(state.stop);
      }
    },
    get cam() {
      return cam;
    },
    /** advance the clock by dt ms (not called while paused) */
    step(dt: number): TourFrame {
      now += dt;
      let leg: TourFrame["leg"] = null;
      if (state.k === "user") {
        if (!state.dragging) {
          /* the zoom drifts back to the overview distance while the user turns the globe */
          cam = { c: cam.c, z: cam.z + (TOUR.zoomOverview - cam.z) * Math.min(1, dt / 900) };
          if (now - state.idle > TOUR.resumeAfter) {
            state = { k: "hold", stop: "overview", since: now };
            fly(target() ?? nearest());
          }
        }
      } else if (state.k === "fly") {
        const p = Math.min(1, (now - state.t0) / state.dur);
        const e = ease(p);
        const to = camOf(state.to);
        cam = { c: slerp(state.from.c, to.c, e), z: state.from.z + (to.z - state.from.z) * e + state.hop * Math.sin(Math.PI * p) };
        if (typeof state.fromStop === "number" && typeof state.to === "number") {
          const a = route.indexOf(state.fromStop);
          const b = route.indexOf(state.to);
          if (a >= 0 && b === a + 1) leg = { k: a, t: e };
        }
        if (p >= 1) state = { k: "hold", stop: state.to, since: now };
      } else {
        cam = camOf(state.stop);
        const t = target();
        if (t !== null && t !== state.stop) fly(t);
        else if (t === null) {
          const hold = state.stop === "overview" ? TOUR.holdOverview : TOUR.holdCity;
          if (now - state.since > hold) fly(seq[(seq.indexOf(state.stop) + 1) % seq.length]!);
        }
      }
      const holding = state.k === "hold" ? state.stop : null;
      return { cam, holding, leg, routeLit: holding === "overview", user: state.k === "user" };
    },
  };
}

export type GlobeTour = ReturnType<typeof createGlobeTour>;
