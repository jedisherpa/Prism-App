import React, { startTransition, useEffect, useRef, useState } from "react";
import createPrismHeroScene from "@/pages/PrismHero/createPrismHeroScene";
import "./index.css";

const PRISM_STATES = [
  {
    id: "idle",
    label: "Idle",
    description: "Gold resting state",
  },
  {
    id: "thinking",
    label: "Thinking",
    description: "Teal active pulse",
  },
  {
    id: "response",
    label: "Response",
    description: "Gold answer flare",
  },
  {
    id: "error",
    label: "Error",
    description: "Red failure signal",
  },
];

const DEFAULT_TUNING = {
  exposure: 0.96,
  bloom: 0.82,
  glow: 0.9,
  motion: 0.72,
  reflections: 1.18,
  particles: 0.62,
  hover: 0.92,
  look: 0.42,
};

const DEFAULT_MOTION = {
  spinX: 0,
  spinY: 0,
  spinZ: 0,
  zoom: 1,
  speed: 1,
  tilt: 1,
};

const LOOK_PRESETS = [
  {
    id: "studio",
    label: "Studio Glass",
    description: "Crisp, quieter, premium product-shot reflections.",
    tuning: {
      look: 0.08,
      exposure: 0.94,
      bloom: 0.68,
      glow: 0.74,
      reflections: 1.34,
      particles: 0.46,
      motion: 0.66,
    },
  },
  {
    id: "balanced",
    label: "Balanced",
    description: "A controlled midpoint between studio polish and myth.",
    tuning: {
      look: 0.42,
      exposure: 0.96,
      bloom: 0.82,
      glow: 0.9,
      reflections: 1.18,
      particles: 0.62,
      motion: 0.72,
    },
  },
  {
    id: "artifact",
    label: "Mythic Artifact",
    description: "Warmer, richer, more dramatic reflections and aura.",
    tuning: {
      look: 0.95,
      exposure: 1,
      bloom: 0.96,
      glow: 1.1,
      reflections: 1.28,
      particles: 0.78,
      motion: 0.82,
    },
  },
];

const TUNING_CONTROLS = [
  { id: "look", label: "Look", min: 0, max: 1, step: 0.01 },
  { id: "exposure", label: "Exposure", min: 0.5, max: 1.4, step: 0.01 },
  { id: "bloom", label: "Bloom", min: 0.3, max: 1.6, step: 0.01 },
  { id: "glow", label: "Glow", min: 0.2, max: 1.6, step: 0.01 },
  { id: "motion", label: "Motion", min: 0.2, max: 1.4, step: 0.01 },
  { id: "reflections", label: "Reflections", min: 0.4, max: 1.8, step: 0.01 },
  { id: "particles", label: "Particles", min: 0, max: 1.4, step: 0.01 },
  { id: "hover", label: "Hover", min: 0, max: 1.4, step: 0.01 },
];

const MOTION_CONTROLS = [
  { id: "spinX", label: "Spin X", min: -1.5, max: 1.5, step: 0.01 },
  { id: "spinY", label: "Spin Y", min: -1.5, max: 1.5, step: 0.01 },
  { id: "spinZ", label: "Spin Z", min: -1.5, max: 1.5, step: 0.01 },
  { id: "speed", label: "Speed", min: 0, max: 3, step: 0.01 },
  { id: "tilt", label: "Tilt", min: 0, max: 5, step: 0.01 },
  { id: "zoom", label: "Zoom", min: 0.7, max: 1.6, step: 0.01 },
];

function useReducedMotionPreference() {
  const [reducedMotion, setReducedMotion] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setReducedMotion(mediaQuery.matches);
    mediaQuery.addEventListener("change", updatePreference);
    return () => mediaQuery.removeEventListener("change", updatePreference);
  }, []);

  return reducedMotion;
}

export default function PrismDodecahedronPage() {
  const canvasRef = useRef(null);
  const guiHostRef = useRef(null);
  const guiRef = useRef(null);
  const guiControllersRef = useRef([]);
  const guiStateRef = useRef({
    mode: "idle",
    ...DEFAULT_TUNING,
    ...DEFAULT_MOTION,
    studioGlass() {},
    balancedLook() {},
    mythicArtifact() {},
    resetTuning() {},
    resetMotion() {},
  });
  const controllerRef = useRef(null);
  const reducedMotion = useReducedMotionPreference();
  const [mode, setMode] = useState("idle");
  const [tuning, setTuning] = useState(DEFAULT_TUNING);
  const [motionConfig, setMotionConfig] = useState(DEFAULT_MOTION);

  useEffect(() => {
    const controller = createPrismHeroScene(canvasRef.current, {
      reducedMotion,
      mode,
      enableScroll: false,
      enablePointer: true,
      enableClickCycle: true,
      stageStyle: "minimal",
      initialConfig: {
        ...tuning,
        ...motionConfig,
      },
      onModeChange: (nextMode) => setMode(nextMode),
    });

    controllerRef.current = controller;
    return () => controller.destroy();
  }, [reducedMotion]);

  useEffect(() => {
    controllerRef.current?.setMode(mode);
  }, [mode]);

  useEffect(() => {
    controllerRef.current?.setConfig({
      ...tuning,
      ...motionConfig,
    });
  }, [motionConfig, tuning]);

  function updateTuning(key, value) {
    startTransition(() => {
      setTuning((current) => ({
        ...current,
        [key]: value,
      }));
    });
  }

  function resetTuning() {
    startTransition(() => {
      setTuning(DEFAULT_TUNING);
    });
  }

  function updateMotion(key, value) {
    startTransition(() => {
      setMotionConfig((current) => ({
        ...current,
        [key]: value,
      }));
    });
  }

  function resetMotion() {
    startTransition(() => {
      setMotionConfig(DEFAULT_MOTION);
    });
  }

  function applyLookPreset(preset) {
    startTransition(() => {
      setTuning((current) => ({
        ...current,
        ...preset.tuning,
      }));
    });
  }

  const activeLookPreset =
    LOOK_PRESETS.find(
      (preset) => Math.abs(tuning.look - preset.tuning.look) < 0.08
    )?.id ?? "custom";

  useEffect(() => {
    let isCancelled = false;

    async function setupGui() {
      const { default: GUI } = await import("lil-gui");
      if (isCancelled || !guiHostRef.current) return;

      const gui = new GUI({
        container: guiHostRef.current,
        title: "Prism Debug",
        width: 320,
      });
      guiRef.current = gui;
      gui.domElement.classList.add("prism-debug-panel");

      const guiState = guiStateRef.current;
      const hoverControl = TUNING_CONTROLS.find(
        (control) => control.id === "hover"
      );
      const registerController = (controller) => {
        guiControllersRef.current.push(controller);
        return controller;
      };
      const patchTuning = (nextPartial) => {
        startTransition(() => {
          setTuning((current) => ({
            ...current,
            ...nextPartial,
          }));
        });
      };
      const patchMotion = (nextPartial) => {
        startTransition(() => {
          setMotionConfig((current) => ({
            ...current,
            ...nextPartial,
          }));
        });
      };

      guiState.studioGlass = () => applyLookPreset(LOOK_PRESETS[0]);
      guiState.balancedLook = () => applyLookPreset(LOOK_PRESETS[1]);
      guiState.mythicArtifact = () => applyLookPreset(LOOK_PRESETS[2]);
      guiState.resetTuning = () => resetTuning();
      guiState.resetMotion = () => resetMotion();

      const stateFolder = gui.addFolder("State");
      registerController(
        stateFolder
          .add(
            guiState,
            "mode",
            PRISM_STATES.map((state) => state.id)
          )
          .name("Mode")
          .onChange((nextMode) => setMode(nextMode))
      );
      stateFolder.open();

      const lookFolder = gui.addFolder("Looks");
      registerController(
        lookFolder.add(guiState, "studioGlass").name("Studio glass")
      );
      registerController(
        lookFolder.add(guiState, "balancedLook").name("Balanced")
      );
      registerController(
        lookFolder.add(guiState, "mythicArtifact").name("Mythic artifact")
      );
      registerController(
        lookFolder
          .add(guiState, "look", 0, 1, 0.01)
          .name("Look mix")
          .onChange((value) => patchTuning({ look: value }))
      );
      lookFolder.open();

      const renderFolder = gui.addFolder("Render");
      TUNING_CONTROLS.filter(
        (control) => !["look", "hover"].includes(control.id)
      ).forEach((control) => {
        registerController(
          renderFolder
            .add(guiState, control.id, control.min, control.max, control.step)
            .name(control.label)
            .onChange((value) => patchTuning({ [control.id]: value }))
        );
      });

      const interactionFolder = gui.addFolder("Interaction");
      registerController(
        interactionFolder
          .add(
            guiState,
            "hover",
            hoverControl.min,
            hoverControl.max,
            hoverControl.step
          )
          .name("Hover")
          .onChange((value) => patchTuning({ hover: value }))
      );
      registerController(
        interactionFolder.add(guiState, "resetTuning").name("Reset tuning")
      );

      const motionFolder = gui.addFolder("Motion");
      MOTION_CONTROLS.forEach((control) => {
        registerController(
          motionFolder
            .add(guiState, control.id, control.min, control.max, control.step)
            .name(control.label)
            .onChange((value) => patchMotion({ [control.id]: value }))
        );
      });
      registerController(
        motionFolder.add(guiState, "resetMotion").name("Reset motion")
      );
      motionFolder.open();

      guiControllersRef.current.forEach((controller) =>
        controller.updateDisplay()
      );
    }

    setupGui();

    return () => {
      isCancelled = true;
      guiControllersRef.current = [];
      guiRef.current?.destroy();
      guiRef.current = null;
    };
  }, [setMode, setMotionConfig, setTuning]);

  useEffect(() => {
    const guiState = guiStateRef.current;
    guiState.mode = mode;
    Object.assign(guiState, tuning, motionConfig);
    guiControllersRef.current.forEach((controller) =>
      controller.updateDisplay()
    );
  }, [mode, motionConfig, tuning]);

  return (
    <div className="prism-dodecahedron-page">
      <div className="prism-dodecahedron-canvas-shell" aria-hidden="true">
        <canvas ref={canvasRef} className="prism-dodecahedron-canvas" />
      </div>

      <div ref={guiHostRef} className="prism-dodecahedron-debug-gui" />

      <main className="prism-dodecahedron-overlay">
        <header className="prism-dodecahedron-header">
          <div>
            <p className="prism-dodecahedron-kicker">WebGL core object</p>
            <h1 className="prism-dodecahedron-title">The Prism</h1>
            <p className="prism-dodecahedron-subtitle">
              A focused sandbox for the dodecahedron itself: improved glass,
              richer reflections, a live glow core, subtle particles, hover
              response, click-to-cycle states, dual reflection looks, and tuning
              controls so we can art direct the WebGL object in real time.
            </p>
          </div>

          <div className="prism-dodecahedron-links">
            <a className="prism-dodecahedron-link" href="/prism-hero">
              Open hero route
            </a>
            <a className="prism-dodecahedron-link" href="/login">
              Back to app
            </a>
          </div>
        </header>

        <section className="prism-dodecahedron-panel">
          <h2>State preview</h2>
          <p>
            Hover the Prism to wake it up, click it to cycle states, or use the
            controls below to tune the render live. This stays focused on the
            WebGL object itself, not the rest of the product UI.
          </p>

          <div className="prism-dodecahedron-states">
            {PRISM_STATES.map((state) => (
              <button
                key={state.id}
                type="button"
                className={`prism-dodecahedron-state${mode === state.id ? " is-active" : ""}`}
                onClick={() => setMode(state.id)}
              >
                {state.label}
                <small>{state.description}</small>
              </button>
            ))}
          </div>

          <p className="prism-dodecahedron-hint">
            Click directly on the Prism to cycle through states.
          </p>

          <div className="prism-dodecahedron-presets">
            {LOOK_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                className={`prism-dodecahedron-preset${activeLookPreset === preset.id ? " is-active" : ""}`}
                onClick={() => applyLookPreset(preset)}
              >
                {preset.label}
                <small>{preset.description}</small>
              </button>
            ))}
          </div>

          <p className="prism-dodecahedron-look-copy">
            Drag <strong>Look</strong> toward `0.00` for tighter studio glass or
            toward `1.00` for the heavier mythic artifact treatment.
          </p>

          <div className="prism-dodecahedron-tuning">
            {TUNING_CONTROLS.map((control) => (
              <label key={control.id} className="prism-dodecahedron-control">
                <span>
                  {control.label}
                  <strong>{tuning[control.id].toFixed(2)}</strong>
                </span>
                <input
                  type="range"
                  min={control.min}
                  max={control.max}
                  step={control.step}
                  value={tuning[control.id]}
                  onChange={(event) =>
                    updateTuning(control.id, Number(event.currentTarget.value))
                  }
                />
              </label>
            ))}
          </div>

          <div className="prism-dodecahedron-actions">
            <button
              type="button"
              className="prism-dodecahedron-link"
              onClick={resetTuning}
            >
              Reset tuning
            </button>
          </div>
        </section>

        <section className="prism-dodecahedron-motion-panel">
          <h2>Motion</h2>
          <p>
            Spin the Prism on each axis, tune rotation speed and tilt response,
            and push the camera in or out from the dedicated motion dock.
          </p>

          <div className="prism-dodecahedron-motion-grid">
            {MOTION_CONTROLS.map((control) => (
              <label
                key={control.id}
                className="prism-dodecahedron-motion-control"
              >
                <span>
                  {control.label}
                  <strong>{motionConfig[control.id].toFixed(2)}</strong>
                </span>
                <input
                  type="range"
                  min={control.min}
                  max={control.max}
                  step={control.step}
                  value={motionConfig[control.id]}
                  onChange={(event) =>
                    updateMotion(control.id, Number(event.currentTarget.value))
                  }
                />
              </label>
            ))}
          </div>

          <div className="prism-dodecahedron-actions">
            <button
              type="button"
              className="prism-dodecahedron-link"
              onClick={resetMotion}
            >
              Reset motion
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
