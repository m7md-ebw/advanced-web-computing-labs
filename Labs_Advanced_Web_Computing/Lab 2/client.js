const logBox = document.getElementById("log");
const savedBox = document.getElementById("savedResults");
const TEST_COUNT = 10;
const POLL_INTERVAL = 500;
const STORAGE_KEY = "lab2-simple-results";
let running = false;

function log(text) {
  logBox.textContent += `${logBox.textContent ? "\n" : ""}${text}`;
}

function payloadBytes(value) {
  return new TextEncoder().encode(JSON.stringify(value)).length;
}

function ageOf(update) {
  return Date.now() - update.server_time_ms;
}

function getResults() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
}

function saveResult(result) {
  const results = getResults();
  results.push(result);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(results));
  savedBox.textContent = `${results.length} result(s) saved.`;
}

function startTest() {
  if (running) return false;
  running = true;
  logBox.textContent = "";
  return true;
}

function finish(method, ages, bytes, requests, connections) {
  const averageAge = ages.reduce((sum, age) => sum + age, 0) / ages.length;
  const result = {
    method,
    updates: ages.length,
    avg_age_ms: Number(averageAge.toFixed(2)),
    payload_bytes: bytes,
    network_bytes: "not recorded",
    requests,
    connections
  };

  saveResult(result);
  log(`${method}: finished`);
  log(`updates: ${result.updates}`);
  log(`average age: ${result.avg_age_ms} ms`);
  log(`payload bytes: ${result.payload_bytes}`);
  log(`network bytes: record from Network panel`);
  log(`requests/connections: ${result.requests}`);
  log(`persistent connections: ${result.connections}`);
}

async function runREST() {
  if (!startTest()) return;

  const ages = [];
  const seen = new Set();
  let requests = 0;
  let bytes = 0;

  try {
    while (ages.length < TEST_COUNT) {
      const response = await fetch(`/api/poll?time=${Date.now()}`);
      const update = await response.json();
      requests += 1;
      bytes += payloadBytes(update);

      if (!seen.has(update.update_id)) {
        seen.add(update.update_id);
        const age = ageOf(update);
        ages.push(age);
        log(`REST update ${update.update_id}: ${age} ms`);
      }

      if (ages.length < TEST_COUNT) {
        await new Promise(resolve => setTimeout(resolve, POLL_INTERVAL));
      }
    }

    finish("REST", ages, bytes, requests, "not measured");
  } catch (error) {
    log(`REST error: ${error.message}`);
  } finally {
    running = false;
  }
}

function runSSE() {
  if (!startTest()) return;

  const ages = [];
  let bytes = 0;
  const source = new EventSource(`/events?time=${Date.now()}`);

  source.onmessage = event => {
    const update = JSON.parse(event.data);
    const age = ageOf(update);
    ages.push(age);
    bytes += payloadBytes(update);
    log(`SSE update ${update.update_id}: ${age} ms`);

    if (ages.length === TEST_COUNT) {
      source.close();
      running = false;
      finish("SSE", ages, bytes, 1, 1);
    }
  };

  source.onerror = () => {
    source.close();
    running = false;
    log("SSE connection error.");
  };
}

function runWebSocket() {
  if (!startTest()) return;

  const ages = [];
  let bytes = 0;
  const protocol = location.protocol === "https:" ? "wss" : "ws";
  const socket = new WebSocket(`${protocol}://${location.host}/ws?time=${Date.now()}`);

  socket.onmessage = event => {
    const update = JSON.parse(event.data);
    const age = ageOf(update);
    ages.push(age);
    bytes += payloadBytes(update);
    log(`WebSocket update ${update.update_id}: ${age} ms`);

    if (ages.length === TEST_COUNT) {
      socket.close();
      running = false;
      finish("WebSocket", ages, bytes, 1, 1);
    }
  };

  socket.onerror = () => {
    socket.close();
    running = false;
    log("WebSocket connection error.");
  };
}

function csvValue(value) {
  const text = String(value ?? "");
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

function downloadCSV() {
  const results = getResults();
  if (!results.length) {
    log("No results saved.");
    return;
  }

  const columns = [
    "method", "updates", "avg_age_ms", "payload_bytes",
    "network_bytes", "requests", "connections"
  ];
  const csv = [columns.join(",")];
  results.forEach(result => {
    csv.push(columns.map(column => csvValue(result[column])).join(","));
  });

  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([csv.join("\n")], { type: "text/csv" }));
  link.download = "lab2_results.csv";
  link.click();
  URL.revokeObjectURL(link.href);
}

function clearResults() {
  localStorage.removeItem(STORAGE_KEY);
  savedBox.textContent = "No results saved.";
  logBox.textContent = "Ready.";
}

document.getElementById("pollButton").onclick = runREST;
document.getElementById("sseButton").onclick = runSSE;
document.getElementById("wsButton").onclick = runWebSocket;
document.getElementById("downloadButton").onclick = downloadCSV;
document.getElementById("clearButton").onclick = clearResults;
savedBox.textContent = `${getResults().length} result(s) saved.`;
