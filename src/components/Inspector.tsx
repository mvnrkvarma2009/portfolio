import { lazy, Suspense, useState, useRef } from "react";
import { Aperture, X, RotateCcw } from "lucide-react";
import { createPortal } from "react-dom";
import type { Settings } from "./Iris";
const Iris = lazy(() => import("./Iris"));
const presets = [
  { name: "Closed", opening: 0, spacing: 0, turn: 0 },
  { name: "Open", opening: 90, spacing: 0, turn: 0 },
  { name: "Exploded", opening: 48, spacing: 100, turn: 60 },
];
const controls = [
  ["opening", "Aperture", 0, 100, "%"],
  ["spacing", "Separation", 0, 100, "%"],
  ["turn", "Viewing angle", -80, 80, "°"],
] as const;
export function Inspector({ still }: { still: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const drive = useRef({ progress: 0, pressed: false });
  const [active, setActive] = useState(false);
  const [settings, set] = useState<Settings>(presets[2]);
  const drag = useRef({ x: 0, angle: 0 });
  return (
    <>
      <button
        className="inspect"
        aria-haspopup="dialog"
        onClick={() => {
          setActive(true);
          ref.current?.showModal();
        }}
      >
        <Aperture size={17} />
        Inspect iris
      </button>
      {createPortal(
        <dialog
          ref={ref}
          className="inspector"
          aria-labelledby="iris-title"

          onClose={() => setActive(false)}
          onClick={(e) => {
            if (e.target === e.currentTarget) ref.current?.close();
          }}
        >
          <section>
            <button
              aria-label="Close inspector"
              className="exit"
              onClick={() => ref.current?.close()}
            >
              <X size={21} />
            </button>
            <figure>
              <div
                className="bench"
                onPointerDown={(e) => {
                  drag.current = { x: e.clientX, angle: settings.turn };
                  e.currentTarget.setPointerCapture(e.pointerId);
                }}
                onPointerMove={(e) => {
                  if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                    const turn = Math.round(
                      drag.current.angle +
                        ((drag.current.x - e.clientX) * 180) /
                          e.currentTarget.clientWidth,
                    );
                    set((s) => ({
                      ...s,
                      turn: Math.max(-80, Math.min(80, turn)),
                    }));
                  }
                }}
              >
                {active && (
                  <Suspense fallback={<span>Loading iris…</span>}>
                    <Iris drive={drive} still={still} manual={settings} />
                  </Suspense>
                )}
              </div>
              <figcaption>Drag horizontally to rotate</figcaption>
            </figure>
            <aside>
              <span className="label">Interactive model</span>
              <h2 id="iris-title">Inside the iris</h2>
              <p>
                Twelve overlapping blades control the opening. Pull the rings
                apart to see how the blades sit between them.
              </p>
              <div className="poses">
                {presets.map((p) => (
                  <button
                    key={p.name}
                    aria-pressed={controls.every(
                      ([key]) => p[key] === settings[key],
                    )}
                    onClick={() => set(p)}
                  >
                    {p.name}
                  </button>
                ))}
              </div>
              {controls.map(([key, label, min, max, unit]) => (
                <label key={key}>
                  {label}
                  <output>
                    {settings[key]}
                    {unit}
                  </output>
                  <input
                    type="range"
                    aria-label={label}
                    aria-valuetext={settings[key] + unit}
                    min={min}
                    max={max}
                    value={settings[key]}
                    onChange={(e) =>
                      set({ ...settings, [key]: e.target.valueAsNumber })
                    }
                  />
                </label>
              ))}
              <button className="resetView" onClick={() => set(presets[2])}>
                <RotateCcw size={15} />
                Reset view
              </button>
            </aside>
          </section>
        </dialog>,
        document.body,
      )}
    </>
  );
}
