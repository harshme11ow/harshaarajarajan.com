import { useEffect, useMemo, useState } from "react";

// Three-scene ASCII engineering reel: CubeSat comms, vehicle + telemetry,
// and ESP32 wireless lighting control. All visuals are plain text.
const W = 60;
const H = 22;
const SCENE_MS = 9000;
const DISSOLVE_MS = 950;
const SCENE_ANIMATION_MS = SCENE_MS + DISSOLVE_MS;
const LAMP_PACKET_MS = 1100;
const LAMP_GLOW_MS = 2800;
const STEP_MS = 90;

const scenes = [
  { id: "01", title: "CubeSat communications", detail: "Telemetry and ground acknowledgment" },
  { id: "02", title: "Vehicle test", detail: "Simulated drive and telemetry" },
  { id: "03", title: "ESP32 wireless lamp control", detail: "Wi-Fi command to a remote receiver" },
];

function blank() {
  return Array.from({ length: H }, () => Array(W).fill(" "));
}
function glyph(g, x, y, char) {
  if (x >= 0 && y >= 0 && x < W && y < H) g[y][x] = char;
}
function text(g, x, y, str) {
  for (let i = 0; i < str.length; i++) glyph(g, x + i, y, str[i]);
}
function stamp(g, x, y, lines) {
  lines.forEach((row, i) => text(g, x, y + i, row));
}
function line(g, x1, y1, x2, y2, char) {
  const steps = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), 1);
  for (let n = 0; n <= steps; n++) {
    glyph(g, Math.round(x1 + (x2 - x1) * n / steps), Math.round(y1 + (y2 - y1) * n / steps), char);
  }
}
function stars(g, progress) {
  for (let i = 0; i < 16; i++) {
    const near = i % 7 === 0;
    // Stagger whole-character steps so the field drifts without jumping together.
    const stagger = ((i * 7) % 16) / 16;
    const drift = Math.floor(progress * (near ? 5 : 3) + stagger);
    const x = (i * 37 + 13 + W - drift) % W;
    const y = (i * 11 + i * i * 7 + 2) % H;
    glyph(g, x, y, near ? "+" : ".");
  }
}
function raster(g) {
  return g.map((row) => row.join("")).join("\n");
}
function clamp(x, a = 0, b = 1) {
  return Math.min(b, Math.max(a, x));
}
function dissolve(from, to, amount) {
  if (amount <= 0) return from;
  if (amount >= 1) return to;
  const a = from.split("\n");
  const b = to.split("\n");
  return a.map((row, y) => {
    let result = "";
    for (let x = 0; x < W; x++) {
      const noise = ((x * 17 + y * 13 + x * y * 3) % 23) / 23;
      const threshold = 0.07 + 0.79 * (x / (W - 1)) + 0.14 * noise;
      result += amount >= threshold ? b[y][x] : row[x];
    }
    return result;
  }).join("\n");
}

function earthHorizon(g) {
  const limb = [
    [49, "___________"],
    [42, "______/"],
    [38, "___/"],
    [35, "__/"],
    [33, "_/"],
    [31, "_/"],
    [30, "/"],
    [29, "/"],
  ];
  // Clear the starfield on the planet side of the horizon.
  limb.forEach(([x, edge], i) => {
    const y = 14 + i;
    g[y].fill(" ", x);
    text(g, x, y, edge);
  });
  text(g, 37, 18, "~ ~");
  text(g, 52, 18, "~ ~ ~");
  text(g, 41, 20, "~ ~ ~");
  text(g, 53, 20, "EARTH");
}

// Scene 1: a foreground 2U CubeSat sends packets to a dish on Earth's limb.
function satelliteFrame(p) {
  const g = blank();
  stars(g, p);
  earthHorizon(g);
  const radio = { x: 36, y: 8 };
  const ground = { x: 50, y: 11 };
  const downlink = p < 0.5;
  const travel = downlink ? p * 2 : (1 - p) * 2;

  text(g, 3, 1, "2U CUBESAT                        UHF RADIO LINK");
  stamp(g, 3, 3, [
    "     +-----------------------+",
    "    /___________/___________/|",
    "   /___________/___________/ |",
    "  +-----------+-----------+  |",
    "  | #### #### | #### #### |  |",
    "  |-----------+-----------|  o---",
    "  | #### #### | #### #### |  |",
    "  |           |           | /",
    "  +-----------+-----------+/",
  ]);

  stamp(g, 49, 11, ["\\_/", " | ", "_+_"]);
  text(g, 44, 16, "Ground station");
  line(g, radio.x, radio.y, ground.x, ground.y - 1, ".");
  glyph(g, Math.round(radio.x + (ground.x - radio.x) * travel),
    Math.round(radio.y + (ground.y - radio.y) * travel), downlink ? ">" : "<");
  text(g, 3, 17, downlink ? "Downlink: health telemetry" : "Uplink: acknowledgment");
  text(g, 3, 19, downlink ? "Battery V / board temp." : "Ground confirms receipt");
  return raster(g);
}

// Scene 2A: short fast car.
function carDriving(p) {
  const g = blank();
  const tick = Math.floor(p * 42);
  const y = 9 + (tick % 9 === 0 ? 1 : 0);
  const wheel = tick % 2 === 0 ? "O" : "@";
  text(g, 3, 2, "ROAD TEST / HIGH-SPEED RUN      SIMULATED VISUAL");
  text(g, 39, 4, `SPEED ${Math.round(86 + p * 28)} MPH`);

  for (let k = 0; k < 17; k++) {
    const x = (k * 13 - tick * 4 + 6000) % W;
    if (x < 23) text(g, x, 7 + (k % 3) * 2, k % 3 === 0 ? "====" : "--");
  }
  for (let k = 0; k < 13; k++) {
    const x = (k * 11 - tick * 5 + 6000) % W;
    text(g, x, 18, "______");
    text(g, (x + 6) % W, 20, "----");
  }
  line(g, 0, 16, 59, 16, ".");

  stamp(g, 16, y, [
    "      _____________",
    "  ___/ __     __  \\___",
    " /___ /_/\\___/_/\\____\\",
    "|_______________________|",
    `    (${wheel})           (${wheel})`,
  ]);
  return raster(g);
}

function vehicleTelemetry(p) {
  const g = blank();
  const rpm = Math.round(4700 + 850 * Math.sin(p * 8));
  const speed = Math.round(96 + 14 * Math.sin(p * 5));
  text(g, 4, 3, "+-- VEHICLE TELEMETRY / SIMULATED FEED ----------------+");
  text(g, 4, 5, `|  RPM       ${String(rpm).padStart(4)}      CAN BUS   /  ONLINE`.padEnd(52) + "|");
  text(g, 4, 7, "|  THROTTLE  67%".padEnd(52) + "|");
  text(g, 4, 9, `|  SPEED     ${String(speed).padStart(3)} MPH      GEAR      /  3`.padEnd(52) + "|");
  const load = "#".repeat(Math.max(2, Math.round(11 + Math.sin(p * 8) * 4))).padEnd(22, ".");
  text(g, 4, 11, (`|  LOAD  [${load}]`).padEnd(52) + "|");
  text(g, 4, 14, "|    SIMULATED SENSOR TRACE".padEnd(52) + "|");
  for (let x = 11; x < 53; x++) {
    const v = Math.sin(x / 3.2 - p * 12) * 1.5 + Math.sin(x / 6) * 1.6;
    glyph(g, x, Math.round(17 - v), v > 0 ? "/" : "\\");
  }
  text(g, 4, 20, "+--------------------------------------------------+");
  return raster(g);
}
function carFrame(p) {
  const drive = carDriving(clamp(p / 0.60));
  const telemetry = vehicleTelemetry(p);
  // Split the scene evenly between road-test imagery and telemetry.
  return dissolve(drive, telemetry, clamp((p - 0.40) / 0.20));
}

// Scene 3: the packet crosses open space before the receiver powers the lamp.
function bulbFrame(p) {
  const g = blank();
  const age = p * SCENE_ANIMATION_MS;
  const on = age >= LAMP_PACKET_MS;
  const glow = clamp((age - LAMP_PACKET_MS) / LAMP_GLOW_MS);
  const bulbX = 46;
  const bulbY = 8;

  text(g, 3, 1, "ESP32 LAMP CONTROLLER            2.4 GHz WI-FI");
  stamp(g, 3, 4, [
    "+---------------------+",
    "|   _|-|_|-|_|-|_     |",
    "|   +-------------+   |",
    "| o |    ESP32    | o |",
    "| o |    WROOM    | o |",
    "| o +-------------+ o |",
    "| o                 o |",
    "| o     [ UART ]    o |",
    "| o                 o |",
    "| o  EN       BOOT  o |",
    "+-------+-----+-------+",
    "        | USB |",
    "        +-----+",
  ]);
  stamp(g, 39, 16, [
    "+-------------+",
    "|  Receiver   |",
    "| Lamp switch |",
    "+-------------+",
  ]);

  // The packet leaves the PCB antenna across open space.
  line(g, 27, 5, 38, 17, ".");
  if (!on) {
    const travel = age / LAMP_PACKET_MS;
    glyph(g, Math.round(27 + 11 * travel), Math.round(5 + 12 * travel), ">");
  }

  stamp(g, bulbX - 4, bulbY - 3, [
    "  .---.  ",
    " /     \\ ",
    on ? "|  ###  |" : "|       |",
    on ? "|  ###  |" : "|       |",
    " \\     / ",
    "  \\___/  ",
    "   |_|   ",
  ]);
  // Route the receiver output around the rays and into the lamp base.
  stamp(g, bulbX + 1, 11, ["-+", " |"]);
  line(g, bulbX + 2, 13, bulbX + 2, 15, "|");

  if (on) {
    const radiusX = 6 + Math.floor(glow * 3);
    const radiusY = 5 + Math.floor(glow * 2);
    glyph(g, bulbX - radiusX, bulbY, "-");
    glyph(g, bulbX + radiusX, bulbY, "-");
    glyph(g, bulbX, bulbY - radiusY, "|");
    glyph(g, bulbX, bulbY + radiusY, "|");
    glyph(g, bulbX - radiusX + 1, bulbY - radiusY + 1, "\\");
    glyph(g, bulbX + radiusX - 1, bulbY - radiusY + 1, "/");
    glyph(g, bulbX - radiusX + 1, bulbY + radiusY - 1, "/");
    glyph(g, bulbX + radiusX - 1, bulbY + radiusY - 1, "\\");
  }

  text(g, 3, 20, on
    ? "Command received. Lamp output on."
    : "Sending command. Lamp output off.");
  return raster(g);
}

const renderers = [satelliteFrame, carFrame, bulbFrame];

function frameAt(ms) {
  const cycleIndex = Math.floor(ms / SCENE_MS) % scenes.length;
  const offset = ms % SCENE_MS;
  const dissolveStart = SCENE_MS - DISSOLVE_MS;

  // Both scenes advance during the dissolve. At the boundary, the incoming
  // scene has already played one overlap and continues from that same age.
  const outgoing = renderers[cycleIndex]((offset + DISSOLVE_MS) / SCENE_ANIMATION_MS);
  if (offset <= dissolveStart) return { ascii: outgoing, active: cycleIndex, transition: 0 };

  const incomingIndex = (cycleIndex + 1) % scenes.length;
  const incomingAge = offset - dissolveStart;
  const transition = incomingAge / DISSOLVE_MS;
  const incoming = renderers[incomingIndex](incomingAge / SCENE_ANIMATION_MS);
  return {
    ascii: dissolve(outgoing, incoming, transition),
    active: transition > 0.53 ? incomingIndex : cycleIndex,
    transition,
  };
}

export default function ProjectArchiveReel() {
  const [elapsed, setElapsed] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReducedMotion(query.matches);
      if (query.matches) {
        setPlaying(false);
      }
    };
    update();
    query.addEventListener?.("change", update);
    return () => query.removeEventListener?.("change", update);
  }, []);

  useEffect(() => {
    if (!playing) return;
    const interval = setInterval(() => {
      if (!document.hidden) setElapsed((ms) => (ms + STEP_MS) % (SCENE_MS * scenes.length));
    }, STEP_MS);
    return () => clearInterval(interval);
  }, [playing]);

  const { ascii, active, transition } = useMemo(() => {
    if (reducedMotion && !playing) {
      const index = Math.floor(elapsed / SCENE_MS) % scenes.length;
      return { ascii: renderers[index](0.7), active: index, transition: 0 };
    }
    return frameAt(elapsed);
  }, [elapsed, reducedMotion, playing]);

  const nextScene = () => {
    setElapsed((ms) => ((Math.floor(ms / SCENE_MS) + 1) % scenes.length) * SCENE_MS +
      (reducedMotion ? SCENE_MS * 0.7 : 0));
  };

  return (
    <div className="archive-reel" role="region" aria-label="Animated ASCII illustrations of a CubeSat communications link, a vehicle test and telemetry display, and an ESP32 wireless lamp controller">
      <div className="archive-reel-screen">
        <div className="archive-reel-grid" aria-hidden="true" />
        <pre className="archive-reel-ascii" aria-hidden="true">{ascii}</pre>
        <div
          className="archive-reel-sweep"
          aria-hidden="true"
          style={{ opacity: transition > 0 ? 1 : 0, left: `${transition * 100}%` }}
        />
      </div>
      <div className="archive-reel-bottom">
        <div className="archive-reel-description" aria-live="off">
          <strong>{scenes[active].title}</strong>
          <span>{scenes[active].detail}</span>
        </div>
        <div className="archive-reel-actions">
          <button type="button" onClick={() => setPlaying((value) => !value)}
            aria-label={playing ? "Pause ASCII animation" : "Play ASCII animation"}
            aria-pressed={!playing}>
            {playing ? "PAUSE" : "PLAY"}
          </button>
          <button type="button" onClick={nextScene} aria-label="Next ASCII scene">NEXT ↗</button>
        </div>
      </div>
      <div className="archive-reel-progress" style={{ gridTemplateColumns: `repeat(${scenes.length}, minmax(0, 1fr))` }} aria-hidden="true">
        {scenes.map((scene, i) => <span key={scene.id} className={i === active ? "is-active" : ""} />)}
      </div>
    </div>
  );
}
