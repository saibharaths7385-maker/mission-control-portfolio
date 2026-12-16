const $ = (id) => document.getElementById(id);
const projects = [
  {
    name: "SKYNEX",
    subtitle: "UAV digital twin",
    glyph: "✦",
    desc: "A UAV digital twin that explores how changes in engine telemetry can flag unusual behaviour.",
    details:
      "Mission-dependent simulated engine data; telemetry-driven dashboard concepts; anomaly detection and degradation trends. This remains a development project—no real-aircraft operational validation is claimed.",
    focus: ["AEROSPACE", "DIGITAL TWIN", "SIMULATION"],
  },
  {
    name: "ORBITGUARD-X",
    subtitle: "Spacecraft systems",
    glyph: "◎",
    desc: "A software-first environment for exploring spacecraft power, thermal behaviour, telemetry and fault management.",
    details:
      "A spacecraft simulation concept spanning environmental and power changes, fault-handling logic and visual explanations. Demonstrations are software models, not flight-proven systems.",
    focus: ["SPACE", "SYSTEMS", "FAULT LOGIC"],
  },
  {
    name: "NEUROBRIDGE",
    subtitle: "Neural-symbolic AI",
    glyph: "⌘",
    desc: "A prototype bringing together neural-network inference and editable decision rules with an inspectable reasoning trace.",
    details:
      "An interactive neural-symbolic lab featuring editable conditions, comparisons and model evaluation tools. Intended for explainable software experimentation.",
    focus: ["AI", "RULES", "INTERPRETABILITY"],
  },
  {
    name: "SYNAPSE",
    subtitle: "Multi-agent engineering",
    glyph: "⌁",
    desc: "An engineering software platform concept in which specialized AI agents collaborate on planning, coding, testing and refinement.",
    details:
      "Experimentation with engineering-agent roles and coordination under practical computing constraints. Features vary by development stage.",
    focus: ["AGENTS", "SOFTWARE", "ENGINEERING"],
  },
];
const open = (html) => {
  $("dialogContent").innerHTML = html;
  $("details").showModal();
};
$("closeDialog").onclick = () => $("details").close();
$("details").addEventListener("click", (e) => {
  if (e.target === $("details")) $("details").close();
});
$("printResumeBtn").onclick = () => window.print();
const expected =
  "https://saibharaths7385-maker.github.io/mission-control-portfolio/";
const published =
  location.hostname === "saibharaths7385-maker.github.io" &&
  location.pathname.startsWith("/mission-control-portfolio/");
if (published) $("qrNote").textContent = "QR opens this published portfolio.";
$("shareButton").onclick = async () => {
  const url = published ? location.href.split("#")[0] : expected;
  if (!published) {
    open(
      `<div class="eyebrow">PUBLICATION PENDING</div><h2 class="dialog-title">The portfolio is not live yet.</h2><p>Publish the files to GitHub Pages first, then share the QR or the public link.</p><p class="cmd">${expected}</p>`,
    );
    return;
  }
  try {
    if (navigator.share) await navigator.share({ title: document.title, url });
    else if (navigator.clipboard) {
      await navigator.clipboard.writeText(url);
      open(
        '<h2 class="dialog-title">Link copied</h2><p>The portfolio address was copied to your clipboard.</p>',
      );
    } else open(`<p class="cmd">${url}</p>`);
  } catch (e) {
    /* user cancelled */
  }
};
const draw = () => {
  const c = $("signal"),
    rect = c.getBoundingClientRect(),
    w = Math.max(100, Math.floor(rect.width * devicePixelRatio)),
    h = Math.max(100, Math.floor(rect.height * devicePixelRatio));
  if (c.width !== w || c.height !== h) {
    c.width = w;
    c.height = h;
  }
  const ctx = c.getContext("2d");
  ctx.clearRect(0, 0, w, h);
  ctx.strokeStyle = "#34566e";
  ctx.lineWidth = Math.max(1, devicePixelRatio);
  for (let i = 1; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(0, (i * h) / 5);
    ctx.lineTo(w, (i * h) / 5);
    ctx.stroke();
  }
  const vib = Number($("vibration").value),
    t = Number($("temperature").value);
  ctx.strokeStyle = "#90efcf";
  ctx.lineWidth = 2 * devicePixelRatio;
  ctx.beginPath();
  for (let i = 0; i < w; i++) {
    let x = i / w;
    let y =
      0.5 +
      Math.sin(x * 36) * (0.05 + vib * 0.025) +
      Math.sin(x * 107) * (0.014 + Math.max(0, t - 65) * 0.001);
    if (!i) ctx.moveTo(i, h * y);
    else ctx.lineTo(i, h * y);
  }
  ctx.stroke();
};
const health = () => {
  let t = Number($("temperature").value),
    v = Number($("vibration").value),
    score = Math.max(
      0,
      Math.round(100 - Math.max(0, t - 65) * 1.3 - Math.max(0, v - 2) * 7),
    );
  $("temperatureOut").textContent = t + " °C";
  $("vibrationOut").textContent = v.toFixed(1) + " mm/s";
  $("tempRead").textContent = t + "°";
  $("vibRead").textContent = v.toFixed(1);
  $("healthRead").textContent = score + "%";
  const status =
    score < 45
      ? "CRITICAL / SIMULATED INSPECTION REQUIRED"
      : score < 75
        ? "CAUTION / SIMULATED ELEVATED STRESS"
        : "NORMAL / WITHIN ILLUSTRATIVE LIMITS";
  $("healthStatus").innerHTML =
    `<b>${status}</b><br/>Estimated illustrative health score: ${score}%`;
  draw();
};
$("temperature").oninput = $("vibration").oninput = health;
$("faultBtn").onclick = () => {
  $("temperature").value = 108;
  $("vibration").value = 8;
  health();
};
$("resetBtn").onclick = () => {
  $("temperature").value = 65;
  $("vibration").value = 2;
  health();
};
let eclipse = false;
const power = () => {
  let load = Number($("loadSlider").value),
    solar = eclipse ? 0 : 8,
    net = solar - load;
  $("loadOut").textContent = load + " W";
  $("solarRead").textContent = solar + " W";
  $("loadRead").textContent = load + " W";
  $("netRead").textContent = (net > 0 ? "+" : "") + net + " W";
  $("powerStatus").innerHTML =
    `<b>${eclipse ? "ECLIPSE / SOLAR GENERATION OFF" : "SUNLIGHT / SOLAR GENERATION ACTIVE"}</b><br/>${net >= 0 ? "Illustrative surplus available." : "Illustrative battery support required."}`;
  $("eclipseBtn").textContent = eclipse ? "EXIT ECLIPSE" : "ENTER ECLIPSE";
};
$("loadSlider").oninput = power;
$("eclipseBtn").onclick = () => {
  eclipse = !eclipse;
  power();
};
$("powerReset").onclick = () => {
  eclipse = false;
  $("loadSlider").value = 4;
  power();
};
health();
power();
