const resultsBody = document.querySelector("#results");
const statusBox = document.querySelector("#status");
const fallbackBox = document.querySelector("#fallback");
const requestCount = 20;
const timeoutMs = 1000;
const maximumRetries = 3;
let lastSuccessfulResult = null;

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function requestOnce() {
  const started = performance.now();
  const response = await fetch("/api/data", { cache: "no-store" });
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Request failed");
  }

  return {
    data,
    time: performance.now() - started
  };
}

async function requestWithTimeout() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const started = performance.now();

  try {
    const response = await fetch("/api/data", {
      cache: "no-store",
      signal: controller.signal
    });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Request failed");
    }

    return {
      data,
      time: performance.now() - started
    };
  } finally {
    clearTimeout(timer);
  }
}

async function runPlainTest() {
  const times = [];
  let freshSuccesses = 0;
  let failures = 0;

  for (let i = 0; i < requestCount; i += 1) {
    const started = performance.now();
    try {
      await requestOnce();
      freshSuccesses += 1;
      times.push(performance.now() - started);
    } catch (error) {
      failures += 1;
      times.push(performance.now() - started);
    }
  }

  return {
    name: "Plain requests",
    requests: requestCount,
    freshSuccesses,
    failures,
    retries: 0,
    fallbacks: 0,
    averageTime: average(times)
  };
}

async function runProtectedTest() {
  const times = [];
  let freshSuccesses = 0;
  let failures = 0;
  let retries = 0;
  let fallbacks = 0;

  for (let i = 0; i < requestCount; i += 1) {
    const started = performance.now();
    let completed = false;

    for (let attempt = 0; attempt <= maximumRetries; attempt += 1) {
      try {
        const result = await requestWithTimeout();
        lastSuccessfulResult = result.data;
        freshSuccesses += 1;
        completed = true;
        break;
      } catch (error) {
        if (attempt < maximumRetries) {
          retries += 1;
          await sleep(50);
        }
      }
    }

    if (!completed) {
      failures += 1;
      if (lastSuccessfulResult !== null) {
        fallbacks += 1;
        fallbackBox.textContent = `Fallback used for request ${i + 1}: showing the last successful result\n${JSON.stringify(lastSuccessfulResult, null, 2)}`;
      }
    }

    times.push(performance.now() - started);
  }

  return {
    name: "Timeout + retries + fallback",
    requests: requestCount,
    freshSuccesses,
    failures,
    retries,
    fallbacks,
    averageTime: average(times)
  };
}

function average(values) {
  if (values.length === 0) return 0;
  return values.reduce((total, value) => total + value, 0) / values.length;
}

function addResult(result) {
  const row = document.createElement("tr");
  row.innerHTML = `
    <td>${result.name}</td>
    <td>${result.requests}</td>
    <td>${result.freshSuccesses}</td>
    <td>${result.failures}</td>
    <td>${result.retries}</td>
    <td>${result.fallbacks}</td>
    <td>${result.averageTime.toFixed(2)}</td>
  `;
  resultsBody.appendChild(row);
}

async function runTest(testFunction) {
  document.querySelectorAll("button").forEach(button => button.disabled = true);
  statusBox.textContent = "Running test... Please wait.";
  try {
    const result = await testFunction();
    addResult(result);
    statusBox.textContent = `${result.name} finished.`;
  } catch (error) {
    statusBox.textContent = `Test error: ${error.message}`;
  }
  document.querySelectorAll("button").forEach(button => button.disabled = false);
}

document.querySelector("#plainButton").addEventListener("click", () => runTest(runPlainTest));
document.querySelector("#protectedButton").addEventListener("click", () => runTest(runProtectedTest));
document.querySelector("#clearButton").addEventListener("click", () => {
  resultsBody.innerHTML = "";
  lastSuccessfulResult = null;
  fallbackBox.textContent = "No saved result yet.";
  statusBox.textContent = "Results cleared.";
});
