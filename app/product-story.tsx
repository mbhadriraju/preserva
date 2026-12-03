"use client";

import { useEffect, useRef, useState } from "react";
import type { Viewer } from "./viewer";

const signals = [
  {
    title: "Sense changes in the air",
    body: "As foods ripen and spoil, they release volatile compounds. Preserva monitors changes in fridge air alongside temperature and humidity.",
  },
  {
    title: "Connect changes to what’s inside",
    body: "Preserva combines air readings with a view of the shelf to identify which foods are at risk of spoiling.",
  },
  {
    title: "Know what to use first",
    body: "A phone alert points out what to use soon, so you can plan your next meal around what you already bought.",
  },
];

export function ProductStory() {
  const story = useRef<HTMLDivElement>(null);
  const chapter = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvasHost = useRef<HTMLDivElement>(null);
  const viewer = useRef<Viewer | null>(null);
  const view = useRef(false);
  const [part, setPart] = useState(0);
  const [exploded, setExploded] = useState(false);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const root = story.current!;
    const device = chapter.current!;
    const object = stage.current!;
    const host = canvasHost.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let disposed = false;
    let progress = 0;
    let interactive = false;

    function update() {
      frame = 0;
      const bounds = root.getBoundingClientRect();
      const deviceBounds = device.getBoundingClientRect();
      const stickyTop = Number.parseFloat(getComputedStyle(root).getPropertyValue("--nav-height"));
      const distance = deviceBounds.top - bounds.top;
      const offset = stickyTop - bounds.top;
      progress = Math.min(1, Math.max(0, offset / Math.max(1, distance)));
      const dock = Math.min(1, Math.max(0, (progress - 0.23) / 0.77));
      object.style.setProperty("--dock", String(dock * dock * (3 - 2 * dock)));
      root.style.setProperty("--hero-height", `${distance}px`);
      interactive = motion.matches || progress > 0.92;
      setActive(interactive);
      viewer.current?.scroll(progress, interactive, motion.matches);
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    update();
    const resize = new ResizeObserver(schedule);
    resize.observe(root);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    motion.addEventListener("change", schedule);

    import("./viewer").then(async ({ createViewer }) => {
      if (disposed) return;
      const model = await createViewer(host, () => {
        if (!disposed) setReady(false);
      });
      if (disposed) {
        model.dispose();
        return;
      }
      viewer.current = model;
      model.scroll(progress, interactive, motion.matches);
      model.explode(view.current);
      setReady(true);
    }).catch(() => {
      if (!disposed) setReady(false);
    });

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      motion.removeEventListener("change", schedule);
      viewer.current?.dispose();
      viewer.current = null;
    };
  }, []);

  function toggleExploded() {
    view.current = !view.current;
    setExploded(view.current);
    viewer.current?.explode(view.current);
  }

  return (
    <div className="product-story" id="top" ref={story}>
      <div className="stage-track">
        <div className="stage-sticky">
          <div className={`hardware-stage${ready && active ? " can-drag" : ""}`} ref={stage}>
            <div className={`stage-fallback${ready || exploded ? " is-hidden" : ""}`} />
            {exploded && !ready && <div className="stage-fallback exploded-fallback" />}
            <div className="hardware-canvas" ref={canvasHost} />
          </div>
        </div>
      </div>
      <section className="hero" aria-labelledby="hero-title">
        <div className="shell hero-inner">
          <div className="hero-copy">
            <p className="eyebrow"><span /> A sensor for the fridge you own</p>
            <h1 id="hero-title">Eat it before<br />it <em>goes.</em></h1>
            <p className="hero-description">Get an early heads-up about which foods to use first. Waste less of what you buy with a small sensor that fits the fridge you already own.</p>
            <div className="hero-actions">
              <a className="button button-primary" href="#waitlist">Join the waitlist</a>
              <a className="text-link" href="#device">Explore the device</a>
            </div>
          </div>
          <div className="hero-meta" aria-hidden="true">
            <span><i />Preserva enclosure</span><span>106 × 65 × 32 mm</span>
          </div>
        </div>
      </section>
      <section className="device" id="device" ref={chapter} aria-labelledby="device-title">
        <div className="shell device-inner">
          <div className="device-copy section-intro">
            <p className="eyebrow">How Preserva works</p>
            <h2 id="device-title">Your fridge has<br className="wide-break" /> signals</h2>
            <div className="signal-list">
              {signals.map((signal, index) => (
                <div className="signal" key={signal.title}>
                  <button type="button" id={`signal-${index}`} aria-expanded={part === index} aria-controls={`detail-${index}`} onClick={() => setPart(part === index ? -1 : index)}>
                    {signal.title}<span aria-hidden="true">{part === index ? "−" : "+"}</span>
                  </button>
                  <div id={`detail-${index}`} hidden={part !== index} aria-labelledby={`signal-${index}`}>
                    <p>{signal.body}</p>
                    {index === 2 && (
                      <div className="example-alert">
                        <small>Example alert</small>
                        <strong>Use your strawberries soon</strong>
                        <span>Move them to tonight’s menu</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="viewer-area" role="group" aria-label="Preserva enclosure viewer">
            <div className="viewer-tools">
              <p>{ready ? "Drag to rotate, or use the controls" : "Preserva enclosure preview"}</p>
              <div className="viewer-buttons">
                {ready && <>
                  <button type="button" onClick={() => viewer.current?.turn(-1)} aria-label="Rotate model left">↶</button>
                  <button type="button" onClick={() => viewer.current?.turn(1)} aria-label="Rotate model right">↷</button>
                  <button type="button" onClick={() => viewer.current?.reset()}>Reset view</button>
                </>}
                <button className="exploded-button" type="button" aria-pressed={exploded} onClick={toggleExploded}>Exploded view</button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
