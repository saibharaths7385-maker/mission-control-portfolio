"use strict";
const names = [
  "Home",
  "Projects",
  "Live lab",
  "Code",
  "Journey",
  "Résumé",
  "About",
];
const icons = [
  "M3 10 12 3l9 7v10h-6v-7H9v7H3Z",
  "M2 6q0-2 2-2h5l3 3h8q2 0 2 2v9q0 2-2 2H4q-2 0-2-2ZM2 10h20",
  "M2 12h5l3-9 4 18 3-9h5",
  "M7 7l-5 5 5 5M17 7l5 5-5 5M14 3l-4 18",
  "M5 7a3 3 0 1 0 0-6 3 3 0 1 0 0 6ZM5 7v6q0 6 6 6h4M18 22a3 3 0 1 0 0-6 3 3 0 1 0 0 6ZM11 4h8v7m-8 0 8-7",
  "M5 2h10l5 5v15H5ZM14 2v6h6M9 12h7M9 16h5",
  "M12 12a5 5 0 1 0 0-10 5 5 0 1 0 0 10ZM3 21a9 7 0 0 1 18 0Z",
];
const colors = [
  "#2787ff",
  "#e29921",
  "#0bb999",
  "#9263ff",
  "#e36391",
  "#5180ed",
  "#687889",
];
const nav = document.querySelector("nav"),
  pane = $("window"),
  view = $("viewport");
const slides = [$("top"), ...view.children];
const svg = (path) => '<svg viewBox="0 0 24 24"><path d="' + path + '"/></svg>';
nav.innerHTML = names
  .map(
    (n, i) =>
      '<button data-go="' +
      i +
      '" title="' +
      n +
      '" style="--color:' +
      colors[i] +
      '"><span>' +
      svg(icons[i]) +
      "</span>" +
      n +
      "</button>",
  )
  .join("");
let current = 0,
  minimized = 0,
  presenting = false;
const setMode = (on) => {
  presenting = on;
  document.body.classList.toggle("present", on);
  $("start").textContent = on ? "Continue →" : "Start presentation";
  if (!on) $("start").insertAdjacentHTML("afterbegin", svg("M6 4l13 8-13 8Z"));
};
const display = (i) => {
  current = (i + slides.length) % slides.length;
  slides.forEach((s, n) => (s.hidden = n !== current));
  pane.hidden = !current;
  document.body.classList.toggle("inside", !!current);
  pane.style.translate = "";
  $("caption").textContent = names[current];
  $("count").innerHTML =
    "<strong>0" + (current + 1) + "</strong><span></span>07";
  [...nav.children].forEach((b, n) =>
    b.setAttribute("aria-current", n === current ? "page" : "false"),
  );
  $("next").title = current === 6 ? "Back to home" : "Next slide";
  $("next").setAttribute("aria-label", $("next").title);
  view.scrollTop = 0;
  if (current === 2) requestAnimationFrame(draw);
  if (current === 3) showCode();
  if (current === 2) selectLab(chosen);
  if (current) view.focus({ preventScroll: true });
  else {
    pane.classList.remove("large");
    $("max").ariaLabel = $("max").title = "Maximize";
  }
  if (location.hash !== "#" + slides[current].id)
    history.replaceState(null, "", "#" + slides[current].id);
};
function home() {
  setMode(false);
  display(0);
}
function move(direction) {
  if (presenting && (current + direction < 1 || current + direction > 6)) {
    home();
    return;
  }
  display(current + direction);
}
$("prev").onclick = () => move(-1);
$("next").onclick = () => move(1);
$("start").onclick = () => {
  setMode(true);
  display(1);
};
$("close").onclick = home;
$("min").onclick = () => {
  minimized = current;
  home();
  nav.children[minimized].classList.add("sleep");
};
$("max").onclick = () => {
  $("max").ariaLabel = $("max").title = pane.classList.toggle("large")
    ? "Restore"
    : "Maximize";
  pane.style.translate = "";
};
document.querySelectorAll("[data-go]").forEach(
  (b) =>
    (b.onclick = () => {
      const i = +b.dataset.go;
      nav.querySelector(".sleep")?.classList.remove("sleep");
      i ? display(i) : home();
    }),
);
const exit = document.createElement("button");
exit.id = "exit";
exit.textContent = "Exit presentation ×";
exit.onclick = home;
nav.after(exit);
const full = $("screen");
if (!document.fullscreenEnabled) full.hidden = true;
full.onclick = () =>
  document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen();
document.onfullscreenchange = () => {
  full.ariaLabel = full.title = document.fullscreenElement
    ? "Exit fullscreen"
    : "Enter fullscreen";
};
function clock() {
  document.querySelector("time").textContent =
    "BLR  " +
    new Date().toLocaleTimeString("en-GB", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
    });
}
clock();
setInterval(clock, 10000);
let drag;
$("bar").onpointerdown = (e) => {
  if (
    e.target.closest("button") ||
    presenting ||
    pane.classList.contains("large") ||
    innerWidth < 800
  )
    return;
  const rect = pane.getBoundingClientRect();
  drag = { x: e.clientX - rect.left, y: e.clientY - rect.top };
  $("bar").setPointerCapture(e.pointerId);
};
$("bar").onpointermove = (e) => {
  if (!drag) return;
  const x = Math.max(
    0,
    Math.min(innerWidth - pane.offsetWidth, e.clientX - drag.x),
  );
  const y = Math.max(
    0,
    Math.min(innerHeight - pane.offsetHeight, e.clientY - drag.y),
  );
  pane.style.translate =
    x - pane.offsetLeft + "px " + (y - pane.offsetTop) + "px";
};
$("bar").onlostpointercapture = () => (drag = null);
window.onresize = () => (pane.style.translate = "");
new ResizeObserver(() => {
  if (current === 2) draw();
}).observe($("signal"));
document.addEventListener("keydown", (e) => {
  if ($("details").open || e.ctrlKey || e.altKey || e.metaKey) return;
  if (e.key === "Escape") return home();
  if (e.target.closest("input,select,pre")) return;
  if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
    e.preventDefault();
    move(e.key === "ArrowRight" ? 1 : -1);
  }
});
let touch;
document.ontouchstart = (e) => {
  touch = e.target.closest("pre,input,select,.tabs,dialog")
    ? null
    : e.touches[0];
};
document.ontouchend = (e) => {
  if (!touch || $("details").open) return;
  const dx = e.changedTouches[0].clientX - touch.clientX,
    dy = e.changedTouches[0].clientY - touch.clientY;
  if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 2)
    move(dx < 0 ? 1 : -1);
  touch = null;
};
const tabs = document.querySelector(".tabs");
tabs.insertAdjacentHTML(
  "beforeend",
  '<button role="tab" aria-controls="aiView">Rule trace</button><button role="tab" aria-controls="agentView">Agent flow</button>',
);
const labs = ["UAV health", "Orbital power", "Rule trace", "Agent flow"];
let chosen = 0;
function selectLab(i) {
  chosen = i;
  [...tabs.children].forEach((b, j) => {
    b.setAttribute("aria-selected", String(i === j));
    $(b.getAttribute("aria-controls")).classList.toggle("hidden", i !== j);
  });
  requestAnimationFrame(draw);
}
[...tabs.children].forEach((b, i) => {
  b.textContent = labs[i];
  b.onclick = () => selectLab(i);
});
function launch(i) {
  selectLab(i);
  display(2);
}
$("beacon").onclick = () => launch(1);
function classify() {
  const score = Number($("confidence").value);
  const limit = Number($("threshold").value);
  const accepted = score >= limit;
  $("decision").textContent =
    score +
    "% confidence " +
    (accepted ? "≥" : "<") +
    " " +
    limit +
    "% threshold → " +
    (accepted ? "Accept prediction" : "Send to human review");
}
$("confidence").oninput = $("threshold").oninput = classify;
classify();
let phase = 0;
function walkthrough() {
  const steps = [
    "Planner · Define a kilometres-to-miles converter.",
    "Engineer · Return kilometres × 0.621371.",
    "Tester · 10 km gives 6.21371 mi. Test passed.",
    "Reviewer · Check units and document rounding.",
  ];
  $("stages").innerHTML = steps
    .map(
      (s, i) =>
        '<p class="status" style="opacity:' +
        (i > phase ? 0.35 : 1) +
        '">' +
        (i < phase ? "✓ " : i === phase ? "→ " : "") +
        s +
        "</p>",
    )
    .join("");
  $("advance").textContent = phase === 3 ? "Restart" : "Next stage →";
}
$("advance").onclick = () => {
  phase = (phase + 1) % 4;
  walkthrough();
};
walkthrough();
const sources = [
  ["health_scoring.py", "feature_engineering.py"],
  [],
  [],
  ["core.py"],
];
const snippets = [[health, draw], [power], [classify], [walkthrough]];
const src = $("project"),
  file = $("file");
projects.forEach((p, i) => {
  src.add(new Option(p.name, i));
  const item = document.createElement("article");
  item.innerHTML =
    '<div class="eyebrow">0' +
    (i + 1) +
    " / " +
    p.subtitle +
    "</div><h3>" +
    p.name +
    "</h3><p>" +
    p.desc +
    '</p><div class="actions"><button class="btn primary">Try demo →</button><button class="btn">&lt;/&gt; Code</button></div>';
  item.querySelector(".primary").onclick = () => launch(i);
  item.querySelector(".btn:last-child").onclick = () => read(i);
  $("projects").append(item);
});
function read(i) {
  chosen = i;
  display(3);
}
$("labCode").onclick = () => read(chosen);
$("run").onclick = () => launch(chosen);
src.onchange = () => read(+src.value);
function showCode() {
  src.value = chosen;
  file.replaceChildren();
  for (const name of sources[chosen]) file.add(new Option(name, name));
  file.add(new Option("Portfolio demo.js", "demo"));
  render();
}
let version = 0;
async function render() {
  const revision = ++version;
  const demo = file.value === "demo";
  $("copy").textContent = "Copy code";
  $("origin").textContent = demo
    ? "JavaScript · Illustrative portfolio demo · " + labs[chosen]
    : "Python · " +
      (chosen === 0
        ? "dexathon-final / backend / twin / "
        : "MULTI-AGENT- / backend / ") +
      file.value;
  $("code").textContent = "Loading…";
  $("copy").disabled = true;
  try {
    let content;
    if (demo)
      content = snippets[chosen]
        .map((fn) =>
          fn.toString().startsWith("function")
            ? fn.toString()
            : "const " + fn.name + " = " + fn.toString() + ";",
        )
        .join("\n\n");
    else {
      const response = await fetch("code/" + file.value);
      if (!response.ok) throw Error();
      content = await response.text();
    }
    if (revision !== version) return;
    $("code").replaceChildren();
    for (const part of content
      .split(
        /(#[^\n]*|\b(?:const|let|if|else|function|return|def|class|from|import|try|for|in|except|True|False|None|async|await)\b)/g,
      )
      .entries()) {
      const el = document.createElement("span");
      el.textContent = part[1];
      if (part[0] % 2)
        el.style.color = part[1].startsWith("#") ? "#83baa0" : "#c19aff";
      $("code").append(el);
    }
    $("code").parentNode.scrollTo(0, 0);
    $("copy").disabled = false;
  } catch {
    if (revision === version)
      $("code").textContent =
        "Cannot load this file. Select another file or reload.";
  }
}
file.onchange = render;
$("copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText($("code").textContent);
    $("copy").textContent = "Copied ✓";
  } catch {
    const r = document.createRange();
    r.selectNodeContents($("code"));
    getSelection().removeAllRanges();
    getSelection().addRange(r);
    $("copy").textContent = "Text selected";
  }
};
const initial =
  location.hash === "#archive"
    ? 6
    : slides.findIndex((s) => s.id === location.hash.slice(1));
selectLab(0);
display(initial < 0 ? 0 : initial);
