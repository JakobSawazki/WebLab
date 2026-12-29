// Ordered like the criteria in content.js, training-sets.js and exercises.js.
// Only these short, predefined references may enter the learning state.
const units = [
  "heading paragraph strong",
  "doctype language charset title body",
  "heading subheading sectionText emphasis",
  "bullets steps",
  "path external jump jump back",
  "picture",
  "caption columns rows rows",
  "video transcript",
  "sheet font color",
  "classes ids classRule idRule",
  "color background font size line align",
  "card padding border margin width box",
  "header nav main footer",
  "sources credit cite",
  "report summary",
  "header nav back main picture bullets columns rows credit sheet font",
];
const quizzes = "heading title subheading steps path picture columns transcript sheet ids line padding main credit path report".split(" ");
const training = {
  "1a":"heading strong subheading sectionText",
  "1b":"doctype language charset title body",
  "2a":"jump bullets jump steps",
  "2b":"caption columns rows",
  "3a":"heading classes sheet classRule font",
  "3b":"card sheet padding border margin",
  "4a":"header nav main heading back",
  "4b":"heading main summary report credit",
};
const small = [
  ["heading strong", "heading strong"],
  ["body title", "doctype language charset"],
  ["subheading sectionText", "emphasis strong", "doctype title body subheading paragraph strong"],
  ["bullets bullets", "steps steps"],
  ["jump path", "back external"],
  ["picture picture", "decorative picture"],
  ["rows rows", "caption columns rows", "colspan colspan", "rowspan rowspan"],
  ["video video", "video transcript", "audio audio transcript", "bullets path picture caption columns"],
  ["sheet sheet", "cssRule cssRule"],
  ["classRule idRule", "color classRule idRule"],
  ["size line", "color background font", "classRule classRule", "marker marker"],
  ["padding border", "width margin box", "font line idRule classRule padding width", "width imageHeight"],
  ["header nav main", "nav footer"],
  ["picture credit", "credit credit credit"],
  ["sheet picture", "report report"],
  ["doctype title sheet back"],
];

export const practiceMap = Object.fromEntries([
  ...units.map((s, i) => ["l" + (i + 1), s.split(" ")]),
  ...quizzes.map((s, i) => ["q" + (i + 1), [s]]),
  ...Object.entries(training).map(([k, s]) => ["t" + k, s.split(" ")]),
  ...small.flatMap((list, i) => list.map((s, j) => ["x" + (i + 1) + "-" + (j + 1), s.split(" ")])),
]);

export function topicOf(item) {
  if (item.source === "l6" && item.index === 0 && item.focus === "dimensions") return "dimensions";
  if (item.source === "l16" && item.index === 2 && item.focus === "sheet") return "sheet";
  if (item.source === "l1" && item.index === 1 && item.focus === "detail") return "detail";
  return practiceMap[item.source][item.index];
}

export function normalizeSupport(raw) {
  const support = { paused: raw?.paused === true, items: [] };
  if (!Array.isArray(raw?.items)) return support;
  const seen = new Set();
  for (const item of raw.items.slice(0, 60)) {
    if (!item || typeof item.source !== "string" || !Object.hasOwn(practiceMap, item.source) ||
        !Number.isInteger(item.index) || item.index < 0 || !topicOf(item)) continue;
    const topic = topicOf(item);
    if (!seen.has(topic)) {
      const clean = {source:item.source, index:item.index, repeat:item.repeat === true};
      if (topicOf(clean) !== topic) clean.focus = topic;
      support.items.push(clean);
      seen.add(topic);
    }
  }
  return support;
}
