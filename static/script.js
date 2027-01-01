const $ = (id) => document.getElementById(id);
let stats = null;
let yourPoint = null;

function drawChart() {
  if (!stats) return;
  const W = 400, H = 280, L = 38, R = 12, T = 12, B = 38;
  const all = [...stats.train, ...stats.test, ...stats.line];
  if (yourPoint) all.push(yourPoint);
  const maxY = Math.ceil(Math.max(100, ...all.map((p) => p.y)) / 20) * 20;
  const sx = (x) => L + (x / 10) * (W - L - R);
  const sy = (y) => H - B - (y / maxY) * (H - T - B);
  const text = (x, y, t, anchor = "middle") =>
    `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="11" fill="#5b5f7a">${t}</text>`;

  let svg = "";
  for (let y = 0; y <= maxY; y += 20) {
    svg += `<line x1="${L}" x2="${W - R}" y1="${sy(y)}" y2="${sy(y)}" stroke="#e6e3fb"/>`;
    svg += text(L - 6, sy(y) + 4, y, "end");
  }
  for (let x = 0; x <= 10; x += 2) svg += text(sx(x), H - B + 16, x);
  svg += text((L + W - R) / 2, H - 4, "Study hours (vertical: marks)");

  const [a, b] = stats.line;
  svg += `<line x1="${sx(a.x)}" y1="${sy(a.y)}" x2="${sx(b.x)}" y2="${sy(b.y)}" stroke="#7c3aed" stroke-width="3"/>`;

  const dot = (p, color, r) =>
    `<circle cx="${sx(p.x)}" cy="${sy(p.y)}" r="${r}" fill="${color}"><title>${p.x} hours, ${p.y} marks</title></circle>`;
  stats.train.forEach((p) => (svg += dot(p, "#4338ca", 4)));
  stats.test.forEach((p) => (svg += dot(p, "#f59e0b", 5)));
  if (yourPoint) svg += dot(yourPoint, "#10b981", 7);

  $("chart").innerHTML =
    `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Study hours against marks with regression line">${svg}</svg>`;
}

async function loadStats() {
  try {
    const response = await fetch("/api/stats");
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    stats = data;
    $("mae").textContent = data.mae.toFixed(2);
    $("mse").textContent = data.mse.toFixed(2);
    $("r2").textContent = data.r2.toFixed(4);
    const sign = data.intercept < 0 ? "−" : "+";
    $("equation").textContent =
      `Marks = ${data.slope.toFixed(2)} × Hours ${sign} ${Math.abs(data.intercept).toFixed(2)}`;
    drawChart();
  } catch (error) {
    $("chart").textContent = "Could not load the graph. Please refresh.";
    ["mae", "mse", "r2"].forEach((id) => ($(id).textContent = "N/A"));
  }
}

$("predict-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const value = $("hours").value.trim();
  const hours = Number(value);
  $("error").textContent = "";
  $("result").hidden = true;
  yourPoint = null;
  drawChart();

  if (value === "" || !Number.isFinite(hours) || hours < 0 || hours > 10) {
    $("error").textContent = "Enter hours between 0 and 10.";
    return;
  }

  const button = $("predict-button");
  button.disabled = true;
  button.textContent = "Predicting...";
  try {
    const response = await fetch("/predict", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ hours }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    $("marks").textContent = data.predicted_marks;
    $("result").hidden = false;
    $("bar-fill").style.width = `${data.predicted_marks}%`;
    yourPoint = { x: data.hours, y: data.predicted_marks };
    drawChart();
  } catch (error) {
    $("error").textContent = error.message || "Prediction failed. Try again.";
  } finally {
    button.disabled = false;
    button.textContent = "Predict Marks";
  }
});

loadStats();
