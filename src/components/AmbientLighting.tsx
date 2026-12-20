import { useEffect, useRef, useState } from "react";
import "./ambient-lighting.css";

const STARTUP_DURATION_MS = 3800;
const REPLAY_EVENT = "st-buddy:replay-intro";
const GLASS_SELECTOR =
  ".glass-card, .glass-panel, .glass-surface, [data-ambient-glass]";

export default function AmbientLighting() {
  const lightingRef = useRef<HTMLDivElement>(null);
  const [showStartup, setShowStartup] = useState(
    () =>
      typeof window !== "undefined" &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  useEffect(() => {
    const handleReplay = () => {
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setShowStartup(true);
      }
    };
    window.addEventListener(REPLAY_EVENT, handleReplay);
    return () => window.removeEventListener(REPLAY_EVENT, handleReplay);
  }, []);

  useEffect(() => {
    if (!showStartup) return;
    const timeout = window.setTimeout(
      () => setShowStartup(false),
      STARTUP_DURATION_MS
    );
    return () => window.clearTimeout(timeout);
  }, [showStartup]);

  useEffect(() => {
    const lighting = lightingRef.current;
    if (
      !lighting ||
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let currentX = targetX;
    let currentY = targetY;
    let trailX = targetX;
    let trailY = targetY;
    let frameId: number | null = null;
    let activeGlass: HTMLElement | null = null;
    let activeButton: HTMLButtonElement | null = null;
    let targetButtonX = 0;
    let targetButtonY = 0;
    let currentButtonX = 0;
    let currentButtonY = 0;

    const setLightPosition = () => {
      lighting.style.setProperty("--ambient-x", `${currentX.toFixed(1)}px`);
      lighting.style.setProperty("--ambient-y", `${currentY.toFixed(1)}px`);
      lighting.style.setProperty("--ambient-trail-x", `${trailX.toFixed(1)}px`);
      lighting.style.setProperty("--ambient-trail-y", `${trailY.toFixed(1)}px`);
    };

    const clearGlass = () => {
      if (!activeGlass) return;
      activeGlass.removeAttribute("data-ambient-lit");
      activeGlass.style.removeProperty("--glass-light-x");
      activeGlass.style.removeProperty("--glass-light-y");
      activeGlass = null;
    };

    const clearButton = () => {
      activeButton?.style.removeProperty("--button-light-x");
      activeButton?.style.removeProperty("--button-light-y");
      activeButton = null;
    };

    const animatePosition = () => {
      currentX += (targetX - currentX) * 0.24;
      currentY += (targetY - currentY) * 0.24;
      trailX += (currentX - trailX) * 0.11;
      trailY += (currentY - trailY) * 0.11;
      if (activeButton) {
        currentButtonX += (targetButtonX - currentButtonX) * 0.42;
        currentButtonY += (targetButtonY - currentButtonY) * 0.42;
        activeButton.style.setProperty("--button-light-x", `${currentButtonX.toFixed(1)}px`);
        activeButton.style.setProperty("--button-light-y", `${currentButtonY.toFixed(1)}px`);
      }
      setLightPosition();

      const settled =
        Math.abs(targetX - currentX) < 0.2 &&
        Math.abs(targetY - currentY) < 0.2 &&
        Math.abs(currentX - trailX) < 0.2 &&
        Math.abs(currentY - trailY) < 0.2 &&
        (!activeButton ||
          (Math.abs(targetButtonX - currentButtonX) < 0.2 &&
            Math.abs(targetButtonY - currentButtonY) < 0.2));

      if (settled) {
        currentX = trailX = targetX;
        currentY = trailY = targetY;
        currentButtonX = targetButtonX;
        currentButtonY = targetButtonY;
        if (activeButton) {
          activeButton.style.setProperty("--button-light-x", `${currentButtonX.toFixed(1)}px`);
          activeButton.style.setProperty("--button-light-y", `${currentButtonY.toFixed(1)}px`);
        }
        setLightPosition();
        frameId = null;
        return;
      }

      frameId = window.requestAnimationFrame(animatePosition);
    };

    const schedulePositionUpdate = () => {
      if (frameId === null) {
        frameId = window.requestAnimationFrame(animatePosition);
      }
    };

    const updateGlassReflection = (event: PointerEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      const glass = target?.closest<HTMLElement>(GLASS_SELECTOR) ?? null;

      if (glass !== activeGlass) {
        clearGlass();
        activeGlass = glass;
      }
      if (!glass) return;

      const bounds = glass.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;

      const x = Math.max(0, Math.min(100, ((event.clientX - bounds.left) / bounds.width) * 100));
      const y = Math.max(0, Math.min(100, ((event.clientY - bounds.top) / bounds.height) * 100));
      glass.style.setProperty("--glass-light-x", `${x.toFixed(1)}%`);
      glass.style.setProperty("--glass-light-y", `${y.toFixed(1)}%`);
      glass.setAttribute("data-ambient-lit", "true");
    };

    const updateButtonLight = (event: PointerEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      const button = target?.closest<HTMLButtonElement>("button") ?? null;

      if (button !== activeButton) {
        clearButton();
        activeButton = button;
        if (activeButton) {
          const bounds = activeButton.getBoundingClientRect();
          currentButtonX = bounds.width / 2;
          currentButtonY = bounds.height / 2;
        }
      }
      if (!activeButton) return;

      const bounds = activeButton.getBoundingClientRect();
      targetButtonX = Math.max(0, Math.min(bounds.width, event.clientX - bounds.left));
      targetButtonY = Math.max(0, Math.min(bounds.height, event.clientY - bounds.top));
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      targetX = event.clientX;
      targetY = event.clientY;
      lighting.dataset.pointerActive = "true";
      updateGlassReflection(event);
      updateButtonLight(event);
      schedulePositionUpdate();
    };

    const stopAmbientLight = () => {
      lighting.dataset.pointerActive = "false";
      clearGlass();
      clearButton();
    };

    const handlePointerOut = (event: PointerEvent) => {
      if (!event.relatedTarget) stopAmbientLight();
    };

    const handleResize = () => {
      if (lighting.dataset.pointerActive !== "true") {
        targetX = window.innerWidth / 2;
        targetY = window.innerHeight / 2;
      }
      schedulePositionUpdate();
    };

    setLightPosition();
    document.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("pointerout", handlePointerOut);
    window.addEventListener("blur", stopAmbientLight);
    window.addEventListener("resize", handleResize);

    return () => {
      document.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("pointerout", handlePointerOut);
      window.removeEventListener("blur", stopAmbientLight);
      window.removeEventListener("resize", handleResize);
      if (frameId !== null) window.cancelAnimationFrame(frameId);
      clearGlass();
      clearButton();
    };
  }, []);

  return (
    <div
      ref={lightingRef}
      className="ambient-lighting"
      data-pointer-active="false"
      data-intro={showStartup ? "true" : "false"}
      aria-hidden="true"
    >
      <div className="ambient-atmosphere" />
      <div className="ambient-glow ambient-glow-main" />
      <div className="ambient-glow ambient-glow-trail" />
      {showStartup && (
        <div className="startup-screen">
          <div className="startup-core-light" />
          <div className="startup-lockup">
            <div className="startup-assembly" aria-hidden="true">
              <div className="startup-orbit" />
              <div className="startup-merge-flash" />
              <div className="startup-object startup-object-coral" />
              <div className="startup-object startup-object-warm" />
              <div className="startup-object startup-object-cube" />
              <div className="startup-object startup-object-shard startup-object-shard-a" />
              <div className="startup-glass">
                <span className="st-mark startup-logo-mark">st.</span>
              </div>
            </div>
            <div className="startup-brand">Buddy</div>
            <p className="startup-tagline">Find your people. Experience more.</p>
          </div>
        </div>
      )}
    </div>
  );
}
