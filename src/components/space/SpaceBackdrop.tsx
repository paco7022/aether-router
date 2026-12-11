import { Starfield } from "./Starfield";

/**
 * Fixed, full-viewport deep-space backdrop shared by the dashboard and public pages.
 * Layers (back to front): nebula plate generated with Nano Banana 3 (slow drift),
 * canvas starfield (twinkle + parallax + shooting stars), a comet that crosses the sky
 * every ~40 s, and a vignette that keeps content readable.
 */
export function SpaceBackdrop({ comet = true, dim = false }: { comet?: boolean; dim?: boolean }) {
  return (
    <div className="space-backdrop" aria-hidden>
      <div className="space-nebula" style={dim ? { opacity: 0.35 } : undefined} />
      <div className="space-glow space-glow-a" />
      <div className="space-glow space-glow-b" />
      <Starfield className="space-stars" />
      {comet && (
        <div className="space-comet">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/space/comet.webp" alt="" width={260} height={242} />
        </div>
      )}
      <div className="space-vignette" />
    </div>
  );
}
