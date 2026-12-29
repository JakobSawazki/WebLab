import { validProfile } from "./state.js";
import { journey } from "./journey.js";

// Use the work that already exists. Visiting a lesson alone must not skip the explanation.
export function hasWork(l, state) {
  if (!l || state.completed.includes(l.id)) return false;
  if (state.quiz[l.id] || state.checks[l.id]?.some(Boolean) || state.notes[l.id]?.trim()) return true;
  const draft = state.drafts[l.id];
  if (!draft) return false;
  const step = journey[l.id];
  const initial = (step.shared && state.drafts[step.previous]) || { html: l.starter, css: "" };
  return draft.html !== initial.html || draft.css !== initial.css ||
    JSON.stringify(draft.pages || []) !== JSON.stringify(initial.pages || []);
}

export function remainingTask(l, state, results) {
  if (state.completed.includes(l.id)) return null;
  if (results.some((r) => !r.passed)) return { target: "code", label: "Am Code weiterarbeiten" };
  if (!state.quiz[l.id]) return { target: "quiz", label: "Zum Verständnischeck" };
  if (!l.checks.every((_, i) => state.checks[l.id]?.[i]))
    return { target: "self", label: "Zur Selbstkontrolle" };
  if (!validProfile(state.profile.name) || !state.profile.className.trim())
    return { target: "profile", label: "Profil ergänzen" };
  return { target: "finish", label: "Zum Abschluss" };
}
