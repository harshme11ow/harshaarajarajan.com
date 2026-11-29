import { useEffect, useId, useRef, useState } from "react";

const topics = ["Hardware", "Software", "Creative"];
const samples = [
  { title: "Antenna test", type: "Hardware", time: 12 },
  { title: "Board bring-up", type: "Hardware", time: 24 },
  { title: "Telemetry viewer", type: "Software", time: 18 },
  { title: "Short film", type: "Creative", time: 8 },
  { title: "Signal logger", type: "Software", time: 16 },
  { title: "Bench photographs", type: "Creative", time: 10 },
];

function ButtonDemo() {
  const [action, setAction] = useState("Choose an action.");
  return (
    <>
      <div className="exp-actions">
        <button className="exp-button exp-primary" onClick={() => setAction("Primary button pressed.")}>Primary</button>
        <button className="exp-button" onClick={() => setAction("Secondary button pressed.")}>Secondary</button>
        <button className="exp-button" disabled>Disabled</button>
      </div>
      <p className="exp-note" role="status">{action}</p>
    </>
  );
}

function SwitchDemo() {
  const [enabled, setEnabled] = useState(false);
  return (
    <>
      <button className="exp-switch" role="switch" aria-checked={enabled} onClick={() => setEnabled(!enabled)}>
        <span aria-hidden="true" />
        Show grid
      </button>
      <div className="exp-preview" data-grid={enabled}>
        <span className="exp-preview-dot" aria-hidden="true">+</span>
      </div>
    </>
  );
}

function CheckboxDemo() {
  const [selected, setSelected] = useState([topics[0]]);
  return (
    <>
      <fieldset className="exp-fieldset">
        <legend>Choose interests</legend>
        {topics.map(topic => (
          <label className="exp-check" key={topic}>
            <input type="checkbox" checked={selected.includes(topic)} onChange={event => {
              setSelected(event.target.checked ? [...selected, topic] : selected.filter(item => item !== topic));
            }} />
            {topic}
          </label>
        ))}
      </fieldset>
      <p className="exp-note" role="status">{selected.length} selected</p>
    </>
  );
}

function RadioDemo() {
  const name = useId();
  const [layout, setLayout] = useState("Grid");
  return (
    <fieldset className="exp-fieldset">
      <legend>Preview layout</legend>
      <div className="exp-actions">
        {["Grid", "List"].map(option => (
          <label className="exp-radio-card" key={option}>
            <input type="radio" name={name} checked={layout === option} onChange={() => setLayout(option)} />
            {option}
          </label>
        ))}
      </div>
      <div className="exp-layout-preview" data-layout={layout} aria-hidden="true"><span /><span /><span /><span /></div>
    </fieldset>
  );
}

function SelectDemo() {
  const [selected, setSelected] = useState(topics[0]);
  return (
    <>
      <label className="exp-label">
        Category
        <select value={selected} onChange={event => setSelected(event.target.value)}>
          {topics.map(topic => <option key={topic}>{topic}</option>)}
        </select>
      </label>
      <p className="exp-note">Showing {samples.filter(sample => sample.type === selected).length} {selected.toLowerCase()} examples.</p>
    </>
  );
}

function SliderDemo() {
  const [intensity, setIntensity] = useState(45);
  return (
    <>
      <label className="exp-label">
        Glow intensity <output>{intensity}%</output>
        <input type="range" min="0" max="100" value={intensity} onChange={event => setIntensity(Number(event.target.value))} />
      </label>
      <div className="exp-preview exp-glow" aria-hidden="true">
        <span style={{ opacity: intensity / 100 }} />
      </div>
    </>
  );
}

function NumberDemo() {
  const [qty, setQty] = useState(3);
  return (
    <>
      <span className="exp-demo-label">Prototype count</span>
      <div className="exp-actions">
        <button className="exp-button" aria-label="Remove a prototype" disabled={qty === 1} onClick={() => setQty(qty - 1)}>−</button>
        <output className="exp-number" aria-label="Prototype count">{qty}</output>
        <button className="exp-button" aria-label="Add a prototype" disabled={qty === 9} onClick={() => setQty(qty + 1)}>+</button>
      </div>
      <p className="exp-note">2 test passes each. Total: {qty * 2}.</p>
    </>
  );
}

function FormDemo() {
  const [submitted, setSubmitted] = useState(false);
  return (
    <form className="exp-form" onSubmit={event => {
      event.preventDefault();
      setSubmitted(true);
    }}>
      <label className="exp-label">
        Test email
        <input type="email" placeholder="name@example.com" required onChange={() => setSubmitted(false)} />
      </label>
      <button className="exp-button exp-primary">Validate</button>
      <p className="exp-note" role="status">{submitted ? "Valid email format. Nothing was sent." : "Try an invalid email to see the browser validation."}</p>
    </form>
  );
}

function TabsDemo() {
  const id = useId();
  const refs = useRef([]);
  const [index, setIndex] = useState(0);
  const panels = ["Explore circuit boards and embedded systems.", "Browse tools and experiments.", "See films, photos, and work outside the lab."];

  function moveFocus(event, current) {
    const next = {
      ArrowLeft: (current + topics.length - 1) % topics.length,
      ArrowRight: (current + 1) % topics.length,
      Home: 0,
      End: topics.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setIndex(next);
    refs.current[next].focus();
  }

  return (
    <>
      <div className="exp-tabs" role="tablist" aria-label="Project topics">
        {topics.map((topic, current) => (
          <button key={topic} ref={element => { refs.current[current] = element; }}
            id={id + "-tab-" + current} role="tab" tabIndex={current === index ? 0 : -1}
            aria-selected={current === index} aria-controls={id + "-panel-" + current}
            onClick={() => setIndex(current)} onKeyDown={event => moveFocus(event, current)}>
            {topic}
          </button>
        ))}
      </div>
      {panels.map((panel, current) => (
        <div className="exp-tab-panel" key={panel} id={id + "-panel-" + current}
          role="tabpanel" aria-labelledby={id + "-tab-" + current} tabIndex={0} hidden={current !== index}>
          {panel}
        </div>
      ))}
    </>
  );
}

function AccordionDemo() {
  const group = useId();
  return (
    <div className="exp-accordion">
      <details name={group} open><summary>Scope</summary><p>Read environmental data from a small sensor board.</p></details>
      <details name={group}><summary>Constraints</summary><p>Budget power and size before choosing components.</p></details>
      <details name={group}><summary>Validation</summary><p>Compare readings against a reference at the bench.</p></details>
    </div>
  );
}

function BreadcrumbDemo() {
  const [level, setLevel] = useState(2);
  const labels = ["Archive", "Hardware", "Sensors"];
  return (
    <>
      <nav aria-label="Demo breadcrumb" className="exp-breadcrumb">
        <ol>
          {labels.slice(0, level + 1).map((label, index) => (
            <li key={label}>
              {index < level
                ? <button className="exp-plain" onClick={() => setLevel(index)}>{label}</button>
                : <span aria-current="location">{label}</span>}
            </li>
          ))}
        </ol>
      </nav>
      {level < 2 && <button className="exp-button" onClick={() => setLevel(level + 1)}>Open {labels[level + 1]}</button>}
      {level === 2 && <p className="exp-note">Select a parent to move up a level.</p>}
    </>
  );
}

function PaginationDemo() {
  const [page, setPage] = useState(0);
  return (
    <>
      <ul className="exp-list">{samples.slice(page * 2, page * 2 + 2).map(sample => <li key={sample.title}>{sample.title}</li>)}</ul>
      <nav className="exp-actions" aria-label="Demo pagination">
        <button className="exp-button" disabled={page === 0} onClick={() => setPage(page - 1)}>Back</button>
        {[0, 1, 2].map(index => (
          <button className="exp-button" key={index} aria-label={"Page " + (index + 1)} aria-current={page === index ? "page" : undefined} onClick={() => setPage(index)}>
            {index + 1}
          </button>
        ))}
        <button className="exp-button" disabled={page === 2} onClick={() => setPage(page + 1)}>Next</button>
      </nav>
    </>
  );
}

function StepperDemo() {
  const [step, setStep] = useState(0);
  const steps = ["Draft", "Prototype", "Review"];
  return (
    <>
      <ol className="exp-steps">
        {steps.map((name, index) => <li key={name} aria-current={step === index ? "step" : undefined}>{name}</li>)}
      </ol>
      <p className="exp-note" role="status">Step {step + 1} of {steps.length}</p>
      <div className="exp-actions">
        <button className="exp-button" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</button>
        <button className="exp-button exp-primary" onClick={() => setStep((step + 1) % steps.length)}>{step === 2 ? "Restart" : "Next step"}</button>
      </div>
    </>
  );
}

function CarouselDemo() {
  const [slide, setSlide] = useState(0);
  const slides = [
    ["Orbit", "A radio packet on its way to Earth."],
    ["Test drive", "A telemetry trace from a simulated run."],
    ["On the bench", "Two devices sharing a wireless link."],
  ];
  return (
    <>
      <div className="exp-slide" data-slide={slide} aria-live="polite">
        <strong>{slides[slide][0]}</strong>
        <span>{slides[slide][1]}</span>
      </div>
      <div className="exp-actions">
        <button className="exp-button" aria-label="Previous slide" onClick={() => setSlide((slide + slides.length - 1) % slides.length)}>←</button>
        <span className="exp-note">{slide + 1} / {slides.length}</span>
        <button className="exp-button" aria-label="Next slide" onClick={() => setSlide((slide + 1) % slides.length)}>→</button>
      </div>
    </>
  );
}

function DemoDialog({ title, dialog, drawer = false, children }) {
  const id = useId();
  return (
    <dialog className={drawer ? "exp-dialog exp-drawer" : "exp-dialog"} ref={dialog} aria-labelledby={id}>
      <header className="exp-dialog-head">
        <h3 id={id}>{title}</h3>
        <form method="dialog">
          <button className="exp-button" aria-label="Close">×</button>
        </form>
      </header>
      {children}
    </dialog>
  );
}

function DialogDemo() {
  const dialog = useRef(null);
  const [confirmed, setConfirmed] = useState(false);
  return (
    <>
      <button className="exp-button exp-primary" onClick={() => dialog.current.showModal()}>Open dialog</button>
      <DemoDialog title="Keep this draft?" dialog={dialog}>
        <p>This confirmation only affects the demo.</p>
        <button className="exp-button exp-primary" onClick={() => {
          setConfirmed(true);
          dialog.current.close();
        }}>Keep draft</button>
      </DemoDialog>
      <p className="exp-note" role="status">{confirmed ? "Draft kept." : "Confirm, close, or press Esc."}</p>
    </>
  );
}

function DrawerDemo() {
  const dialog = useRef(null);
  const [setting, setSetting] = useState(false);
  return (
    <>
      <button className="exp-button" onClick={() => dialog.current.showModal()}>Open settings</button>
      <DemoDialog title="Preview settings" dialog={dialog} drawer>
        <label className="exp-check">
          <input type="checkbox" checked={setting} onChange={event => setSetting(event.target.checked)} />
          Include test data
        </label>
      </DemoDialog>
      <p className="exp-note">{setting ? "Test data included." : "Test data hidden."}</p>
    </>
  );
}

function closeDisclosure(event) {
  if (event.key !== "Escape" || !event.currentTarget.open) return;
  event.currentTarget.open = false;
  event.currentTarget.querySelector("summary")?.focus();
}

function PopoverDemo() {
  return (
    <details className="exp-disclosure" onKeyDown={closeDisclosure} onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
    }}>
      <summary className="exp-button">Show preview details</summary>
      <div className="exp-popover">
        <strong>Prototype preview</strong>
        <p>Updated after the latest bench test. The notes are still a draft.</p>
      </div>
    </details>
  );
}

function DropdownDemo() {
  const menu = useRef(null);
  const [selected, setSelected] = useState("");
  return (
    <>
      <details className="exp-disclosure" ref={menu} onKeyDown={closeDisclosure} onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
      }}>
        <summary className="exp-button">Project actions</summary>
        <ul className="exp-popover exp-options">
          {["Preview", "Duplicate draft", "Archive draft"].map(action => (
            <li key={action}>
              <button onClick={() => {
                setSelected(action);
                menu.current.open = false;
                menu.current.querySelector("summary")?.focus();
              }}>{action}</button>
            </li>
          ))}
        </ul>
      </details>
      <p className="exp-note" role="status">{selected ? "Selected: " + selected : "Select an action to try it."}</p>
    </>
  );
}

function TooltipDemo() {
  const id = useId();
  const [dismissed, setDismissed] = useState(false);
  return (
    <div className="exp-tooltip-anchor" data-dismissed={dismissed} onPointerLeave={() => setDismissed(false)}>
      <button className="exp-button" aria-describedby={id} onBlur={() => setDismissed(false)}
        onKeyDown={event => { if (event.key === "Escape") setDismissed(true); }}>
        Sample rate
      </button>
      <span className="exp-tooltip" role="tooltip" id={id}>The number of measurements taken per second.</span>
    </div>
  );
}

function CommandDemo() {
  const dialog = useRef(null);
  const searchInput = useRef(null);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState("");
  const commands = ["Open project", "Find journal entry", "Show contact links", "Preview résumé"];
  const visible = commands.filter(command => command.toLowerCase().includes(query.trim().toLowerCase()));

  function choose(command) {
    setSelected(command);
    dialog.current.close();
  }

  return (
    <>
      <button className="exp-button" onClick={() => {
        setQuery("");
        dialog.current.showModal();
        searchInput.current.focus();
      }}>Search commands</button>
      <DemoDialog title="Command palette" dialog={dialog}>
        <form className="exp-form" onSubmit={event => {
          event.preventDefault();
          if (visible.length) choose(visible[0]);
        }}>
          <label className="exp-label">
            Find a command
            <input ref={searchInput} type="search" value={query} onChange={event => setQuery(event.target.value)} />
          </label>
          {visible.length ? (
            <ul className="exp-options">
              {visible.map(command => (
                <li key={command}><button type="button" onClick={() => choose(command)}>{command}</button></li>
              ))}
            </ul>
          ) : <p className="exp-note">No matching commands.</p>}
        </form>
      </DemoDialog>
      <p className="exp-note" role="status">{selected ? "Selected: " + selected : "Type to filter the demo commands."}</p>
    </>
  );
}

function ToastDemo() {
  const [visible, setVisible] = useState(false);
  return (
    <>
      <button className="exp-button" onClick={() => setVisible(true)}>Show notification</button>
      {visible && (
        <div className="exp-toast">
          <span role="status">Draft saved.</span>
          <button className="exp-plain" aria-label="Dismiss notification" onClick={() => setVisible(false)}>×</button>
        </div>
      )}
    </>
  );
}

function ProgressDemo() {
  const [value, setValue] = useState(25);
  return (
    <>
      <label className="exp-label">Test progress <output>{value}%</output><progress max={100} value={value} /></label>
      <div className="exp-actions">
        <button className="exp-button" disabled={value === 100} onClick={() => setValue(Math.min(100, value + 25))}>Advance</button>
        <button className="exp-button" onClick={() => setValue(0)}>Reset</button>
      </div>
    </>
  );
}

function SkeletonDemo() {
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (!loading) return;
    const timer = window.setTimeout(() => setLoading(false), 1100);
    return () => window.clearTimeout(timer);
  }, [loading]);

  return (
    <>
      <div className="exp-loading" aria-busy={loading} aria-live="polite">
        {loading ? <div className="exp-skeleton" aria-label="Loading preview"><span /><span /><span /></div>
          : <><strong>Bench report</strong><p>Three sensor readings ready to review.</p></>}
      </div>
      <button className="exp-button" disabled={loading} onClick={() => setLoading(true)}>Simulate loading</button>
    </>
  );
}

function AlertDemo() {
  const [warning, setWarning] = useState(false);
  const [visible, setVisible] = useState(true);
  return (
    <>
      {visible && (
        <div className="exp-alert" data-warning={warning}>
          <span role="status">{warning ? "Check the sensor connection before testing." : "Sensor connection verified."}</span>
          <button className="exp-plain" aria-label="Dismiss alert" onClick={() => setVisible(false)}>×</button>
        </div>
      )}
      <button className="exp-button" onClick={() => {
        setWarning(!warning);
        setVisible(true);
      }}>{warning ? "Show success" : "Show warning"}</button>
    </>
  );
}

function TableDemo() {
  const [sort, setSort] = useState({ key: "title", descending: false });
  const rows = [...samples].sort((a, b) => {
    const difference = sort.key === "time" ? a.time - b.time : a.title.localeCompare(b.title);
    return sort.descending ? -difference : difference;
  });

  function sortBy(key) {
    setSort({ key, descending: sort.key === key && !sort.descending });
  }

  return (
    <table className="exp-table" aria-label="Simulated project durations">
      <thead><tr>
        {[["title", "Project"], ["time", "Minutes"]].map(([key, title]) => (
          <th key={key} scope="col" aria-sort={sort.key === key ? (sort.descending ? "descending" : "ascending") : undefined}>
            <button className="exp-plain" onClick={() => sortBy(key)}>{title} {sort.key === key && <span aria-hidden="true">{sort.descending ? "↓" : "↑"}</span>}</button>
          </th>
        ))}
      </tr></thead>
      <tbody>{rows.map(row => <tr key={row.title}><td>{row.title}</td><td>{row.time}</td></tr>)}</tbody>
    </table>
  );
}

function FilterDemo() {
  const [query, setQuery] = useState("");
  const results = samples.filter(sample => sample.title.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <>
      <label className="exp-label">Filter sample projects<input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Try telemetry" /></label>
      {results.length ? (
        <ul className="exp-list">{results.map(result => <li key={result.title}>{result.title}</li>)}</ul>
      ) : <p className="exp-note" role="status">No matching projects.</p>}
    </>
  );
}

function ChartDemo() {
  const [secondRun, setSecondRun] = useState(false);
  const readings = secondRun ? [58, 41, 66, 74, 63, 84] : [29, 50, 45, 61, 76, 67];
  return (
    <>
      <div className="exp-chart" role="img" aria-label={"Simulated readings: " + readings.join(", ")}>
        {readings.map((reading, index) => <span key={index} style={{ height: reading + "%" }} aria-hidden="true" />)}
      </div>
      <button className="exp-button" onClick={() => setSecondRun(!secondRun)}>{secondRun ? "Show first run" : "Show second run"}</button>
    </>
  );
}

function TimelineDemo() {
  const [active, setActive] = useState(0);
  const milestones = [
    ["Scope", "Define the signals and acceptable error."],
    ["Build", "Assemble the prototype and check continuity."],
    ["Test", "Capture and compare a repeatable set of readings."],
  ];
  return (
    <ol className="exp-timeline">
      {milestones.map(([title, note], index) => (
        <li key={title}>
          <button className="exp-plain" aria-expanded={active === index} onClick={() => setActive(active === index ? -1 : index)}>{title}</button>
          {active === index && <p>{note}</p>}
        </li>
      ))}
    </ol>
  );
}

function FlipDemo() {
  const [flipped, setFlipped] = useState(false);
  return (
    <button className="exp-flip" type="button" aria-pressed={flipped}
      aria-label={flipped ? "Flip card. Prototype 03, sensor board revision B." : "Flip card. Bench photo."}
      onClick={() => setFlipped(!flipped)}>
      <span className="exp-flip-inner">
        <span aria-hidden="true">Bench photo<span>Flip for details ↗</span></span>
        <span aria-hidden="true">Prototype 03<span>Sensor board, revision B</span></span>
      </span>
    </button>
  );
}

function ReorderDemo() {
  const [items, setItems] = useState(["Scope", "Build", "Test"]);
  const dragging = useRef(null);

  function move(from, to) {
    if (from === null || from === to) return;
    setItems(current => {
      const next = [...current];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
  }

  return (
    <ol className="exp-reorder">
      {items.map((item, index) => (
        <li key={item} draggable onDragStart={event => {
          event.dataTransfer.effectAllowed = "move";
          event.dataTransfer.setData("text/plain", item);
          dragging.current = index;
        }} onDragOver={event => { if (dragging.current !== null) event.preventDefault(); }}
        onDragEnd={() => { dragging.current = null; }}
        onDrop={event => {
          event.preventDefault();
          move(dragging.current, index);
          dragging.current = null;
        }}>
          <span><span className="exp-handle" aria-hidden="true">⋮⋮</span>{item}</span>
          <div className="exp-actions">
            <button className="exp-button" aria-label={"Move " + item + " up"} disabled={index === 0} onClick={() => move(index, index - 1)}>↑</button>
            <button className="exp-button" aria-label={"Move " + item + " down"} disabled={index === items.length - 1} onClick={() => move(index, index + 1)}>↓</button>
          </div>
        </li>
      ))}
    </ol>
  );
}

export const experiments = [
  ["buttons", "Button states", "Controls", ButtonDemo],
  ["switch", "Toggle switch", "Controls", SwitchDemo],
  ["checkboxes", "Checkbox group", "Controls", CheckboxDemo],
  ["radio", "Radio cards", "Controls", RadioDemo],
  ["select", "Select field", "Controls", SelectDemo],
  ["slider", "Range slider", "Controls", SliderDemo],
  ["number", "Number stepper", "Controls", NumberDemo],
  ["form", "Form validation", "Controls", FormDemo],
  ["tabs", "Tabs", "Navigation", TabsDemo],
  ["accordion", "Accordion", "Navigation", AccordionDemo],
  ["breadcrumbs", "Breadcrumbs", "Navigation", BreadcrumbDemo],
  ["pagination", "Pagination", "Navigation", PaginationDemo],
  ["stepper", "Step indicator", "Navigation", StepperDemo],
  ["carousel", "Carousel", "Navigation", CarouselDemo],
  ["dialog", "Modal dialog", "Overlays", DialogDemo],
  ["drawer", "Side drawer", "Overlays", DrawerDemo],
  ["popover", "Popover", "Overlays", PopoverDemo],
  ["dropdown", "Dropdown actions", "Overlays", DropdownDemo],
  ["tooltip", "Tooltip", "Overlays", TooltipDemo],
  ["commands", "Command palette", "Overlays", CommandDemo],
  ["toast", "Toast", "Feedback", ToastDemo],
  ["progress", "Progress bar", "Feedback", ProgressDemo],
  ["skeleton", "Skeleton loader", "Feedback", SkeletonDemo],
  ["alert", "Inline alert", "Feedback", AlertDemo],
  ["table", "Sortable table", "Data", TableDemo],
  ["filter", "Live list filter", "Data", FilterDemo],
  ["chart", "Bar chart", "Data", ChartDemo],
  ["timeline", "Timeline", "Data", TimelineDemo],
  ["flip", "Flip card", "Motion", FlipDemo],
  ["reorder", "Drag to reorder", "Motion", ReorderDemo],
].map(([id, title, group, Demo]) => ({ id, title, group, Demo }));
