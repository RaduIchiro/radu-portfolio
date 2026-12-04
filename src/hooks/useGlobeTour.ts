import { useMemo } from "react";
import { createGlobeTour } from "../lib/globeTour";
import type { V3 } from "../lib/vec";

/** One guided-tour state machine for the life of the background globe (see lib/globeTour.ts). */
export function useGlobeTour(cities: V3[], route: number[], overview: V3, phone: boolean) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => createGlobeTour({ cities, route, overview, phone }), []);
}
