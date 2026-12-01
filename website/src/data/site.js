import connect from "./content/connect.json";

export const site = {
  name: "Harshaa Rajarajan",
  wordmark: "HARSHAA'S ORIGINALS",
  shortBio: "An electrical engineering student building things in hardware, software, and everything in between.",
  tagline: "Curiosity, engineered.",
  ...connect.links,
  // Put your approved PDF in public/resume.pdf, then change this to '/resume.pdf'.
  resumePath: "",
};

export const navLinks = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Projects", href: "/projects" },
  { label: "CV", href: "/cv" },
  { label: "Originals", href: "/originals" },
  { label: "Journal", href: "/journal" },
  { label: "Services", href: "/services" },
  { label: "Connect", href: "/connect" },
  { label: "Experimentation", href: "/experimentation" },
];
