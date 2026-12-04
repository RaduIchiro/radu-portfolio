import type { SVGProps } from "react";

/**
 * Radu's mark: six slats, mirrored around the centre, traced from his drawing. Each slat is its own
 * path (data-slat, numbered from the centre outward) so the loader can bring them in one by one.
 * Drawn in currentColor.
 */
export const LOGO_VIEWBOX = "88 74 255 270";

export const LOGO_SLATS = [
  /* centre */ "M170 80 L199.5 140 Q202 146 202 156 L202 266 Q202 274 199.5 280 L170 337 Z",
  /* middle */ "M125 86 L146 152 Q148 158 148 166 L148 250 Q148 258 146 264 L125 331 Z",
  /* outer */ "M95 110 C102.5 128 107 150 107 172 L107 250 C107 271 102.5 291 95 308 Z",
];

export function Logo({ title, ...props }: SVGProps<SVGSVGElement> & { title?: string }) {
  return (
    <svg viewBox={LOGO_VIEWBOX} fill="currentColor" role={title ? "img" : undefined} aria-hidden={title ? undefined : true} {...props}>
      {title && <title>{title}</title>}
      {LOGO_SLATS.map((d, i) => (
        <g key={i} data-slat={i}>
          <path d={d} />
          <path d={d} transform="matrix(-1 0 0 1 431 0)" />
        </g>
      ))}
    </svg>
  );
}
