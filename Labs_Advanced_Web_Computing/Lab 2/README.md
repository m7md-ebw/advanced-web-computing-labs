# Lab 2: Communication Methods

This lab compares REST polling, Server-Sent Events, and WebSockets. All three methods receive updates from the same sensor.

## Files

- `server.py` is the Python server.
- `index.html` is the test page.
- `client.js` runs the tests and saves the results.
- `results.csv` contains all three runs (nine rows, one row per method per run). The original individual run files are also kept in `results/`.
- `lab2_report.md` is the completed short report.

## Requirements

- Python 3
- The `aiohttp` package
- A web browser such as Chrome or Edge

## Run the project

1. Open Command Prompt.
2. Change to this folder. For example:

```text
cd C:\path\to\lab2-communication-paradigms
```

3. Install the package:

```text
py -m pip install aiohttp
```

4. Start the server:

```text
py server.py
```

5. Open this address in the browser:

```text
http://localhost:8000/index.html
```

6. Click **REST polling**.
7. Click **SSE**.
8. Click **WebSocket**.
9. Click **Download CSV** if a new results file is needed.
10. Stop the server with `Ctrl+C` in Command Prompt.

Run one test at a time.

### Network DevTools

Open the browser's Developer Tools (`F12`) and go to the Network tab.

- **REST polling:** Select `Fetch/XHR` and look for `/api/poll`.
- **SSE:** Select `Fetch/XHR` and look for `/events`.
- **WebSocket:** Select `WS` and look for `/ws`.

or simply search for each one using the filter search bar.

## Measurements

The tests record:

- Number of updates
- Average update age
- Approximate JSON payload bytes
- Network bytes from the browser Network panel
- REST requests or SSE/WebSocket connections
- Persistent connections

The update age is measured when the sensor value arrives at the browser. The JSON payload size does not include all network overhead. REST's underlying TCP connection reuse was not measured.

## Measured results

| Method | Updates | Average age (ms) | Payload bytes | Network bytes | Requests/connections |
|---|---:|---:|---:|---:|---:|
| REST | 10 | 298.7 | 1095 | 4.13 KB | 18.7 requests |
| SSE | 10 | 0.9 | 586.7 | 1.0 KB | 1 connection |
| WebSocket | 10 | 0.9 | 586.7 | not recorded | 1 connection |

The WebSocket network value is an estimate because the browser did not show the full WebSocket transfer clearly. The full discussion is in `lab2_report.md`.
