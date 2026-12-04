import { useCallback, useEffect, useRef, useState } from "react";

// ASCII model built from actual points in 3D space. No images, canvas rendering,
// WebGL or additional libraries; the displayed spacecraft consists of text.

const points = [];
const put = (x, y, z, char, part, priority = 0, panel) => {
  points.push({ x, y, z, char, part, priority, panel });
};
function line(a, b, char, part, step = 0.07, priority = 0.1) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const count = Math.max(1, Math.ceil(length / step));
  for (let i = 0; i <= count; i++) {
    const t = i / count;
    put(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t,
      a[2] + (b[2] - a[2]) * t, char, part, priority);
  }
}

const SOLAR_SIDES = [-1, 1];
const SOLAR_ROOT = 1.45;
const SOLAR_TIP = 4.75;
const SOLAR_SLOPE = 0.025;
const SOLAR_COLUMNS = 30;
const SOLAR_HINGE_COLUMNS = [0, 12, 24];
const PANEL_SWING_MS = 1050;
const PANEL_DELAY_MS = 95;
const WING_DELAY_MS = 65;
const DEPLOYMENT_MS = PANEL_SWING_MS + (SOLAR_HINGE_COLUMNS.length - 1) * PANEL_DELAY_MS + WING_DELAY_MS;
const STOWED_ANGLE = 82 * Math.PI / 180;

const POWER_TELEMETRY = [
  { label: "Solar array output", channel: "array" },
  { label: "Battery bus", channel: "bus" },
  { label: "Charge current", channel: "charge" },
];
const TELEMETRY_ROW_DELAY_MS = 240;
const TELEMETRY_SAMPLE_MS = 250;

function samplePowerTelemetry(seconds) {
  // Small pointing changes vary the angle of the arrays to the Sun.
  const sunAngle = Math.acos(0.9) + 0.08 * Math.sin(seconds * 0.22) + 0.005 * Math.sin(seconds * 2.1);
  const solarWatts = 20 * Math.cos(sunAngle);
  const loadWatts = 6.2 + 0.45 * Math.sin(seconds * 0.51) + 0.07 * Math.sin(seconds * 2.7);
  const batteryWatts = solarWatts * 0.9 - loadWatts;

  // Terminal voltage for a 7.9 V pack with 80 mΩ of internal resistance.
  const openCircuitVolts = 7.9;
  const resistance = 0.08;
  const busVolts = (openCircuitVolts + Math.sqrt(openCircuitVolts ** 2 + 4 * resistance * batteryWatts)) / 2;
  const chargeAmps = batteryWatts / busVolts;

  return {
    array: `${solarWatts.toFixed(2)} W`,
    bus: `${busVolts.toFixed(2)} V`,
    charge: `${chargeAmps >= 0 ? "+" : ""}${chargeAmps.toFixed(3)} A`,
  };
}

// Keep the deployed grid intact and place the hinges on its existing seams.
for (const [wing, side] of SOLAR_SIDES.entries()) {
  const near = side * SOLAR_ROOT;
  const far = side * SOLAR_TIP;
  let leaf = 0;
  for (let i = 0; i <= SOLAR_COLUMNS; i++) {
    if (i === SOLAR_HINGE_COLUMNS[leaf + 1]) leaf++;
    const panel = wing * SOLAR_HINGE_COLUMNS.length + leaf;
    for (let j = 0; j <= 18; j++) {
      const x = near + (far - near) * (i / SOLAR_COLUMNS);
      const y = -1.05 + 2.1 * (j / 18);
      const z = side * 0.08 + Math.abs(x) * SOLAR_SLOPE;
      const border = i === 0 || i === SOLAR_COLUMNS || j === 0 || j === 18;
      const seam = i % 6 === 0 || j % 6 === 0;
      put(x, y, z, border ? "#" : seam ? "+" : ":", "power", border ? 0.18 : 0, panel);
    }
  }
  line([side * 0.84, 0, 0], [near, 0, 0], "=", "bus", 0.05, 0.3);
}

// Cube-shaped central bus, with visible shaded faces and reinforced edges.
for (let i = 0; i <= 20; i++) {
  for (let j = 0; j <= 22; j++) {
    const x = -0.85 + (i / 20) * 1.7;
    const y = -0.98 + (j / 22) * 1.96;
    const char = i % 5 === 0 || j % 5 === 0 ? "+" : "@";
    put(x, y, 0.85, char, "bus");
    put(x, y, -0.85, ":", "bus");
  }
}
for (const side of [-1, 1]) {
  for (let j = 0; j <= 22; j++) {
    for (let k = 0; k <= 14; k++) {
      const y = -0.98 + j * 1.96 / 22;
      const z = -0.85 + k * 1.7 / 14;
      put(side * 0.85, y, z, k % 4 === 0 ? "|" : "+", "bus");
    }
  }
  for (let i = 0; i <= 20; i++) {
    for (let k = 0; k <= 14; k++) {
      const x = -0.85 + i * 1.7 / 20;
      const z = -0.85 + k * 1.7 / 14;
      put(x, side * 0.98, z, i % 4 === 0 ? "=" : ".", "bus");
    }
  }
}
for (const x of [-0.85, 0.85]) {
  for (const y of [-0.98, 0.98]) {
    line([x, y, -0.85], [x, y, 0.85], "#", "bus", 0.055, 0.33);
  }
  for (const z of [-0.85, 0.85]) {
    line([x, -0.98, z], [x, 0.98, z], "#", "bus", 0.055, 0.33);
  }
}
for (const y of [-0.98, 0.98]) {
  for (const z of [-0.85, 0.85]) {
    line([-0.85, y, z], [0.85, y, z], "#", "bus", 0.055, 0.33);
  }
}

// Antenna stem, small rim, and receiver at the top of the bus.
line([0, 0.98, 0], [0, 2.10, 0], "|", "comms", 0.04, 0.45);
for (let i = 0; i < 80; i++) {
  const t = i / 80 * Math.PI * 2;
  put(Math.cos(t) * 0.43, 2.05 + Math.sin(t) * 0.13,
    Math.sin(t) * 0.25, "*", "comms", 0.5);
}
line([0, 2.09, 0], [0.27, 2.45, 0.08], "/", "comms", 0.045, 0.55);
put(0.27, 2.45, 0.08, "@", "comms", 0.6);

function solarPanelPoses(elapsed) {
  const columnWidth = (SOLAR_TIP - SOLAR_ROOT) / SOLAR_COLUMNS;
  return SOLAR_SIDES.flatMap((side, wing) => {
    let x = side * SOLAR_ROOT;
    let z = side * 0.08 + SOLAR_ROOT * SOLAR_SLOPE;
    return SOLAR_HINGE_COLUMNS.map((start, leaf) => {
      const end = SOLAR_HINGE_COLUMNS[leaf + 1] ?? SOLAR_COLUMNS;
      const delay = wing * WING_DELAY_MS + leaf * PANEL_DELAY_MS;
      const t = Math.max(0, Math.min(1, (elapsed - delay) / PANEL_SWING_MS));
      const eased = t * t * (3 - 2 * t);
      const angle = (leaf % 2 === 0 ? -1 : 1) * STOWED_ANGLE * (1 - eased);
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const dx = side * (cos - SOLAR_SLOPE * sin);
      const dz = sin + SOLAR_SLOPE * cos;
      const pose = { x, z, dx, dz, restX: SOLAR_ROOT + start * columnWidth };

      // Each folding leaf carries the next hinge at its moving outer edge.
      const width = (end - start) * columnWidth;
      x += dx * width;
      z += dz * width;
      return pose;
    });
  });
}

function renderAscii(cols, rows, yaw, pitch, deploymentElapsed) {
  const grid = Array.from({ length: rows }, () => Array(cols).fill(" "));
  const parts = Array.from({ length: rows }, () => Array(cols).fill("empty"));
  const depth = Array.from({ length: rows }, () => Array(cols).fill(-Infinity));
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const cp = Math.cos(pitch), sp = Math.sin(pitch);
  const scaleX = cols / 11.4;
  const scaleY = rows / 6.7;
  const panelPoses = deploymentElapsed < DEPLOYMENT_MS ? solarPanelPoses(deploymentElapsed) : null;

  // Sparse stars give the scene an archival computer-display feel.
  for (let n = 0; n < 16; n++) {
    const x = (n * 31 + 11) % cols;
    const y = (n * 13 + 3) % rows;
    grid[y][x] = n % 4 === 0 ? "+" : ".";
    parts[y][x] = "star";
  }

  for (const p of points) {
    let modelX = p.x;
    let modelZ = p.z;
    const panel = panelPoses?.[p.panel];
    if (panel) {
      const offset = Math.abs(p.x) - panel.restX;
      modelX = panel.x + panel.dx * offset;
      modelZ = panel.z + panel.dz * offset;
    }
    const x1 = modelX * cy + modelZ * sy;
    const z1 = -modelX * sy + modelZ * cy;
    const y1 = p.y * cp - z1 * sp;
    const z2 = p.y * sp + z1 * cp;
    const x = Math.round(cols / 2 + x1 * scaleX);
    const y = Math.round(rows / 2 - y1 * scaleY);
    if (x < 0 || x >= cols || y < 0 || y >= rows) continue;
    const d = z2 + p.priority;
    if (d > depth[y][x]) {
      depth[y][x] = d;
      grid[y][x] = p.char;
      parts[y][x] = p.part === "bus" ? "body" : "normal";
    }
  }

  // Adjacent characters of the same color are grouped into spans. This keeps
  // the DOM relatively small even as the ASCII model rotates.
  return grid.map((line, row) => {
    const segments = [];
    let currentPart = parts[row][0];
    let text = "";
    for (let col = 0; col < cols; col++) {
      if (parts[row][col] !== currentPart) {
        segments.push({ kind: currentPart, text });
        currentPart = parts[row][col];
        text = "";
      }
      text += line[col];
    }
    segments.push({ kind: currentPart, text });
    return segments;
  });
}

export default function SatelliteScene() {
  const [paused, setPaused] = useState(false);
  const [screen, setScreen] = useState([]);
  const [telemetryRows, setTelemetryRows] = useState(0);
  const [powerReadings, setPowerReadings] = useState(() => samplePowerTelemetry(0));
  const viewport = useRef(null);
  const ascii = useRef(null);
  const size = useRef({ cols: 70, rows: 27 });
  const drag = useRef(null);
  const angleRef = useRef({ yaw: -0.78, pitch: 0.42 });
  const deploymentElapsed = useRef(0);
  const pausedRef = useRef(paused);
  const reducedRef = useRef(false);

  pausedRef.current = paused;

  const draw = useCallback(() => {
    setScreen(renderAscii(size.current.cols, size.current.rows,
      angleRef.current.yaw, angleRef.current.pitch, deploymentElapsed.current));
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      reducedRef.current = media.matches;
      if (!media.matches) return;
      setTelemetryRows(POWER_TELEMETRY.length);
      if (deploymentElapsed.current < DEPLOYMENT_MS) {
        deploymentElapsed.current = DEPLOYMENT_MS;
        draw();
      }
    };
    sync();
    media.addEventListener?.("change", sync);
    return () => media.removeEventListener?.("change", sync);
  }, [draw]);

  useEffect(() => {
    if (telemetryRows === 0 || telemetryRows === POWER_TELEMETRY.length) return;
    const nextRow = window.setTimeout(() => {
      setTelemetryRows((visible) => Math.min(visible + 1, POWER_TELEMETRY.length));
    }, TELEMETRY_ROW_DELAY_MS);
    return () => window.clearTimeout(nextRow);
  }, [telemetryRows]);

  useEffect(() => {
    if (telemetryRows !== POWER_TELEMETRY.length) return;
    const started = performance.now();
    const sample = window.setInterval(() => {
      if (document.hidden || reducedRef.current) return;
      setPowerReadings(samplePowerTelemetry((performance.now() - started) / 1000));
    }, TELEMETRY_SAMPLE_MS);
    return () => window.clearInterval(sample);
  }, [telemetryRows]);

  useEffect(() => {
    const measure = () => {
      if (!viewport.current || !ascii.current) return;
      const style = getComputedStyle(ascii.current);
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      if (ctx) ctx.font = style.font;
      const glyphWidth = ctx?.measureText("M").width || 7;
      const lineHeight = parseFloat(style.lineHeight) || 12;
      size.current = {
        cols: Math.max(32, Math.min(92, Math.floor((viewport.current.clientWidth - 20) / glyphWidth))),
        rows: Math.max(16, Math.min(34, Math.floor((viewport.current.clientHeight - 10) / lineHeight))),
      };
      draw();
    };
    measure();
    const observer = new ResizeObserver(measure);
    if (viewport.current) observer.observe(viewport.current);
    document.fonts?.ready?.then(measure).catch(() => {});
    return () => observer.disconnect();
  }, [draw]);

  useEffect(() => {
    let raf;
    let last = 0;
    let lastDeploymentFrame = null;
    let deploymentInView = false;
    const observer = new IntersectionObserver(([entry]) => {
      deploymentInView = entry.intersectionRatio >= 0.5;
    }, { threshold: 0.5 });
    if (deploymentElapsed.current < DEPLOYMENT_MS && viewport.current) {
      observer.observe(viewport.current);
    }

    const tick = (now) => {
      const canAnimate = !reducedRef.current && !document.hidden;
      let needsDraw = false;
      if (now - last >= 75) {
        last = now;
        if (canAnimate && !pausedRef.current && !drag.current) {
          angleRef.current.yaw += 0.005;
          needsDraw = true;
        }
      }
      if (canAnimate && deploymentElapsed.current < DEPLOYMENT_MS) {
        // Wait for the CRT overlay and for the satellite to enter the viewport.
        if (lastDeploymentFrame === null && deploymentInView &&
            !document.querySelector("html:not([data-route-arrival]) .home-boot")) {
          lastDeploymentFrame = now;
          observer.disconnect();
        }
        if (lastDeploymentFrame !== null && now - lastDeploymentFrame >= 16) {
          const delta = Math.min(50, now - lastDeploymentFrame);
          deploymentElapsed.current = Math.min(DEPLOYMENT_MS, deploymentElapsed.current + delta);
          if (deploymentElapsed.current === DEPLOYMENT_MS) setTelemetryRows(1);
          lastDeploymentFrame = now;
          needsDraw = true;
        }
      }
      if (needsDraw) draw();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [draw]);

  const rotate = (delta) => {
    angleRef.current.yaw += delta;
    draw();
  };

  const begin = (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    drag.current = { x: e.clientX, y: e.clientY, ...angleRef.current };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e) => {
    if (!drag.current) return;
    angleRef.current.yaw = drag.current.yaw + (e.clientX - drag.current.x) * 0.009;
    angleRef.current.pitch = Math.max(-0.72, Math.min(0.72,
      drag.current.pitch - (e.clientY - drag.current.y) * 0.008));
    draw();
  };
  const end = () => {
    drag.current = null;
  };

  return (
    <div className="satellite-widget ascii-widget" aria-label="Interactive ASCII satellite explorer">
      <div className="satellite-topline">
        <div className="satellite-identity">
          <span>TEXT MODEL / SAT_001</span>
          <span>3D ASCII RENDER</span>
        </div>
        <div className="satellite-telemetry" role="group" aria-label="Simulated power telemetry"
          data-pending={telemetryRows === 0 ? "" : undefined}>
          <div className="satellite-telemetry-head">
            <span>Power</span>
            <span>Simulated</span>
          </div>
          <dl>
            {POWER_TELEMETRY.map(({ label, channel }, index) => (
              <div key={label} data-pending={index >= telemetryRows ? "" : undefined}>
                <dt>{label}</dt>
                <dd>{powerReadings[channel]}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <div className="satellite-viewport ascii-viewport" ref={viewport}>
        <div className="space-grid" aria-hidden="true" />
        <div className="ascii-drag-area" role="group" tabIndex={0}
          aria-label="Rotate the ASCII satellite with drag or left and right arrow keys"
          onPointerDown={begin} onPointerMove={move} onPointerUp={end}
          onPointerCancel={end} onLostPointerCapture={end}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
              e.preventDefault();
              rotate(e.key === "ArrowLeft" ? -0.2 : 0.2);
            }
          }}
        >
          <pre className="ascii-scene" ref={ascii} aria-hidden="true">{screen.map((row, i) => (
            <span className="ascii-row" key={i}>{row.map((segment, j) => (
              <span key={j} className={`ascii-${segment.kind}`}>{segment.text}</span>
            ))}{"\n"}</span>
          ))}</pre>
        </div>
      </div>
      <div className="satellite-controls">
        <div className="satellite-caption">
          <span>OBJ_001 / LEO</span>
          <span>DRAG / ARROW KEYS TO ROTATE</span>
        </div>
        <div className="sat-view-buttons">
          <button type="button" onClick={() => rotate(-0.25)} aria-label="Rotate satellite left">←</button>
          <button type="button" onClick={() => rotate(0.25)} aria-label="Rotate satellite right">→</button>
          <button type="button" onClick={() => setPaused((v) => !v)}
            aria-label={paused ? "Resume automatic rotation" : "Pause automatic rotation"}>
            {paused ? "▶" : "Ⅱ"}
          </button>
        </div>
      </div>
    </div>
  );
}
