import { useRef, useState } from "react";

const chapters = [
  ["Acquire", "Find the signal above the noise."],
  ["Track", "Keep the link steady as the spacecraft passes."],
  ["Receive", "Capture and verify the packet."],
];

function ScrollStory() {
  const [progress, setProgress] = useState(0);
  return (
    <>
      <div className="exp-motion-stage exp-orbit" style={{ "--pass": progress }} aria-hidden="true">
        <span className="exp-orbit-ring" />
        <span className="exp-orbit-core" />
        <span className="exp-orbit-packet">+</span>
      </div>
      <div className="exp-scroll-story" tabIndex={0} aria-label="Scroll through the signal pass"
        onScroll={event => {
          const { scrollTop, scrollHeight, clientHeight } = event.currentTarget;
          setProgress(Math.min(1, Math.max(0, scrollTop / Math.max(1, scrollHeight - clientHeight))));
        }}>
        {chapters.map(([title, detail]) => (
          <div className="exp-scroll-chapter" key={title}>
            <strong>{title}</strong>
            <p>{detail}</p>
          </div>
        ))}
      </div>
      <label className="exp-label">Scroll to move through the pass<progress max={1} value={progress} /></label>
    </>
  );
}

function pointerPosition(event) {
  const box = event.currentTarget.getBoundingClientRect();
  return [
    Math.min(1, Math.max(0, (event.clientX - box.left) / Math.max(1, box.width))),
    Math.min(1, Math.max(0, (event.clientY - box.top) / Math.max(1, box.height))),
  ];
}

function SignalField() {
  const position = useRef([0.5, 0.5]);

  function aim(element, x, y) {
    const next = [Math.min(1, Math.max(0, x)), Math.min(1, Math.max(0, y))];
    position.current = next;
    element.style.setProperty("--beam-x", next[0] * 100 + "%");
    element.style.setProperty("--beam-y", next[1] * 100 + "%");
  }

  return (
    <>
      <div className="exp-motion-stage exp-signal-field" tabIndex={0} role="group" aria-label="Signal spotlight. Use arrow keys to aim."
        onPointerMove={event => {
          if (event.pointerType !== "touch") aim(event.currentTarget, ...pointerPosition(event));
        }}
        onPointerDown={event => aim(event.currentTarget, ...pointerPosition(event))}
        onPointerLeave={event => {
          if (event.pointerType !== "touch") aim(event.currentTarget, 0.5, 0.5);
        }}
        onKeyDown={event => {
          const offsets = { ArrowLeft: [-0.1, 0], ArrowRight: [0.1, 0], ArrowUp: [0, -0.1], ArrowDown: [0, 0.1] };
          const offset = offsets[event.key];
          if (!offset) return;
          event.preventDefault();
          aim(event.currentTarget, position.current[0] + offset[0], position.current[1] + offset[1]);
        }}>
        <span className="exp-signal-grid" aria-hidden="true" />
      </div>
      <p className="exp-note">Move the pointer, tap, or use the arrow keys to aim the light.</p>
    </>
  );
}

function CircuitReveal() {
  const [revealed, setRevealed] = useState(false);
  return (
    <>
      <div className="exp-motion-stage exp-circuit" data-revealed={revealed} aria-hidden="true">
        <span className="exp-circuit-back" />
        <span className="exp-circuit-front">
          <span className="exp-circuit-chip" />
        </span>
      </div>
      <button className="exp-button" aria-pressed={revealed} onClick={() => setRevealed(value => !value)}>
        {revealed ? "Hide circuit" : "Reveal circuit"}
      </button>
    </>
  );
}

function TypeCascade() {
  const [replay, setReplay] = useState(0);
  return (
    <>
      <div className="exp-motion-stage exp-type-cascade" key={replay} data-play={replay > 0}>
        {["Build", "Test", "Learn"].map((word, index) => (
          <span className="exp-type-line" key={word} style={{ "--line-delay": index * 100 + "ms" }}>
            <span>{word}</span>
          </span>
        ))}
      </div>
      <button className="exp-button" onClick={() => setReplay(value => value + 1)}>Play type reveal</button>
    </>
  );
}

function MagneticButton() {
  const [pulses, setPulses] = useState(0);
  return (
    <>
      <div className="exp-motion-stage exp-magnetic-stage"
        onPointerMove={event => {
          if (event.pointerType === "touch") return;
          const [x, y] = pointerPosition(event);
          event.currentTarget.style.setProperty("--pull-x", (x - 0.5) * 25 + "px");
          event.currentTarget.style.setProperty("--pull-y", (y - 0.5) * 18 + "px");
        }}
        onPointerLeave={event => {
          event.currentTarget.style.removeProperty("--pull-x");
          event.currentTarget.style.removeProperty("--pull-y");
        }}>
        <button className="exp-magnetic-button" onClick={() => setPulses(value => value + 1)}>
          <span>Send pulse <span aria-hidden="true">↗</span></span>
        </button>
        {pulses > 0 && <span key={pulses} className="exp-pulse-ring" aria-hidden="true" />}
      </div>
      <p className="exp-note" role="status">{pulses ? pulses + (pulses === 1 ? " pulse sent." : " pulses sent.") : "Move near the button, then press it."}</p>
    </>
  );
}

function InstrumentTilt() {
  const [side, setSide] = useState(false);

  function reset(element) {
    element.style.removeProperty("--tilt-x");
    element.style.removeProperty("--tilt-y");
  }

  return (
    <>
      <button className="exp-motion-stage exp-tilt-stage" aria-label="Tilt instrument card" aria-pressed={side}
        onPointerMove={event => {
          if (event.pointerType === "touch") return;
          const [x, y] = pointerPosition(event);
          event.currentTarget.style.setProperty("--tilt-x", (0.5 - y) * 24 + "deg");
          event.currentTarget.style.setProperty("--tilt-y", (x - 0.5) * 30 + "deg");
        }}
        onPointerLeave={event => reset(event.currentTarget)}
        onClick={event => {
          reset(event.currentTarget);
          setSide(value => !value);
        }}>
        <span className="exp-instrument" aria-hidden="true">
          <span className="exp-instrument-grid" />
          <span className="exp-instrument-dial" />
          <span className="exp-instrument-label">Signal strength</span>
        </span>
      </button>
      <p className="exp-note">Move your pointer or press the card to change its angle.</p>
    </>
  );
}

const references = {
  terminal: { title: "Terminal Industries", href: "https://www.awwwards.com/sites/terminal-industries" },
  david: { title: "David Whyte Experience", href: "https://www.awwwards.com/sites/david-whyte-experience" },
  type: { title: "Typography Principles", href: "https://www.awwwards.com/sites/typography-principles" },
  lando: { title: "Lando Norris", href: "https://www.awwwards.com/sites/lando-norris" },
  bruno: { title: "Bruno’s Portfolio", href: "https://www.awwwards.com/sites/brunos-portfolio" },
};

export const motionExperiments = [
  ["scroll-story", "Scroll-driven story", ScrollStory, references.terminal],
  ["signal-spotlight", "Pointer spotlight", SignalField, references.david],
  ["circuit-reveal", "Circuit reveal", CircuitReveal, references.david],
  ["kinetic-type", "Kinetic typography", TypeCascade, references.type],
  ["magnetic-button", "Magnetic button", MagneticButton, references.lando],
  ["instrument-tilt", "Layered 3D tilt", InstrumentTilt, references.bruno],
].map(([id, title, Demo, reference]) => ({ id, title, group: "Motion", Demo, reference }));
