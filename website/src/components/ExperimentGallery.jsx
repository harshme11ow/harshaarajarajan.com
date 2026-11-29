import { useEffect, useState } from "react";
import { experiments } from "./ExperimentDemos.jsx";
import { motionExperiments } from "./ExperimentMotion.jsx";

const storageKey = "harshaa:experimentation-shortlist";
const catalog = [...motionExperiments, ...experiments];
const groups = ["All", ...new Set(catalog.map(experiment => experiment.group)), "Shortlisted"];

export default function ExperimentGallery() {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("All");
  const [shortlisted, setShortlisted] = useState([]);
  const search = query.trim().toLowerCase();

  useEffect(() => {
    try {
      const stored = JSON.parse(window.localStorage.getItem(storageKey) ?? "[]");
      if (Array.isArray(stored)) {
        setShortlisted(catalog.filter(experiment => stored.includes(experiment.id)).map(experiment => experiment.id));
      }
    } catch {
      // The gallery is still usable if storage is unavailable.
    }
  }, []);

  function toggleShortlist(id) {
    const next = shortlisted.includes(id) ? shortlisted.filter(item => item !== id) : [...shortlisted, id];
    setShortlisted(next);
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // Keep the current session's picks even if they cannot persist.
    }
  }

  const visible = new Set(catalog.filter(experiment => {
    const matchesGroup = group === "All" || experiment.group === group ||
      (group === "Shortlisted" && shortlisted.includes(experiment.id));
    return matchesGroup && (experiment.title + " " + experiment.group).toLowerCase().includes(search);
  }).map(experiment => experiment.id));

  return (
    <div className="experiment-gallery">
      <div className="exp-toolbar">
        <label className="exp-label exp-search">
          Find a component
          <input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search tabs, charts, overlays…" />
        </label>
        <div className="exp-filters" role="group" aria-label="Filter components">
          {groups.map(option => (
            <button key={option} className="exp-button" aria-pressed={group === option} onClick={() => setGroup(option)}>
              {option}{option === "Shortlisted" ? " (" + shortlisted.length + ")" : ""}
            </button>
          ))}
        </div>
      </div>
      <p className="exp-count" role="status">{visible.size} of {catalog.length} components</p>
      {visible.size === 0 && (
        <p className="exp-empty">
          {group === "Shortlisted" && !search ? "Star a component to add it to your shortlist." : "No components match this search."}
        </p>
      )}
      <div className="exp-gallery-grid">
        {catalog.map(({ id, title, group: category, Demo, reference }) => (
          <section className="exp-card" key={id} hidden={!visible.has(id)} aria-labelledby={"experiment-" + id}>
            <header className="exp-card-head">
              <div>
                <span className="exp-category">{category}</span>
                <h2 id={"experiment-" + id}>{title}</h2>
              </div>
              <button className="exp-star" type="button" aria-pressed={shortlisted.includes(id)}
                aria-label={"Shortlist " + title} title={"Shortlist " + title} onClick={() => toggleShortlist(id)}>
                <span aria-hidden="true">{shortlisted.includes(id) ? "★" : "☆"}</span>
              </button>
            </header>
            <div className="exp-demo"><Demo /></div>
            {reference && (
              <div className="exp-reference">
                Inspired by <a href={reference.href} target="_blank" rel="noopener noreferrer">{reference.title} <span aria-hidden="true">↗</span></a>
              </div>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
