# Integrated Web Monitoring Dashboard

A working integration (prototype so far) that combines the five selected Advanced Web Computing lab concepts in one browser application. It reads CPU usage and memory usage from the computer running the Python server. CPU temperature is read when LibreHardwareMonitor exposes a sensor through WMI; otherwise the dashboard shows N/A (didnt have time to install and test cpu temperature measurement).

## Concepts combined

- **Lab 1 – HTTP/2 and HTTP/3:** The application can be served through Caddy over HTTPS. Caddy supports HTTP/2 and HTTP/3 on its HTTPS listener; HTTP/3 requires UDP port 443 to be available. The included Caddyfile reverse-proxies to the Python application.
- **Lab 2 – REST, SSE and WebSockets:** The dashboard can switch between REST polling, Server-Sent Events and WebSocket updates. All three deliver the same sensor readings from the same server state.
- **Lab 3 – CDN and single origin:** The Lodash asset can be loaded either from the local `/assets/lodash.min.js` origin route or from jsDelivr. The selected source is displayed in the dashboard.
- **Lab 6 – WebAssembly:** The included `grayscale.wasm` processes an uploaded image. JavaScript and WebAssembly processing times are measured in the browser.
- **Lab 8 – timeout, retry and fallback:** REST snapshot requests use a timeout and up to three retries. If all attempts fail, the dashboard retains and displays the last successful reading. The failure button enables a simulated outage.

## Requirements

- Python 3.10 or newer
- `aiohttp`
- `psutil`
- Optional: `wmi` and LibreHardwareMonitor for CPU temperature
- Any modern browser
- You can use Caddy for HTTPS and HTTP/2/HTTP/3 testing

## Run locally 

1. Open Command Prompt in this folder.
2. Install the dependency:

   ```bash
   py -m pip install aiohttp psutil wmi
   ```

3. Start the server:

   ```bash
   py server.py
   ```

4. Open `http://localhost:8000`.

## run through Caddy 

1. Download the Windows Caddy executable from the official installation page: https://caddyserver.com/docs/install
2. Put `caddy.exe` in this folder, beside the `Caddyfile`.
3. Keep the Python server running in one Command Prompt.
4. Open a second Command Prompt in this folder and run:

   ```bash
   caddy run
   ```

5. If local certificate trust is requested, run `caddy trust` once from an elevated Command Prompt.
6. Open `https://localhost`. Caddy negotiates HTTP/2 and can negotiate HTTP/3 when the browser and network support it. For HTTP/3, allow inbound/outbound UDP 443 locally. Confirm the negotiated protocol in the browser Network panel; do not assume HTTP/3 was used just because HTTPS loaded.

For a basic local run, Caddy is not required. HTTP/3 testing is an optional hosting configuration, not a separate dashboard feature toggle.

## 

1. Start the Python server and open the dashboard.
2. Switch between WebSocket, SSE and REST polling. The same live CPU and memory metrics should continue updating.
3. Change the Lodash source between Local origin and jsDelivr CDN. Check the Network panel to see the selected asset request.
4. Choose a local image and run JavaScript grayscale, then WebAssembly grayscale. Compare the output and displayed processing times.
5. Click **Simulate server failure**. In REST mode, watch retry and fallback counters. Restore the server and observe fresh readings resume. SSE/WebSocket modes report the simulated outage while retaining the last good reading; the browser reconnect behavior can be observed after restoring service.
6. Download the session evaluation CSV.

## Evaluation

The dashboard was tested using three things:

1. **Update delay:** How quickly new readings appear in the browser.
2. **Failure handling:** How the dashboard behaves when the server fails or disconnects.
3. **Processing time:** How long JavaScript and WebAssembly take to process an image.

The tests were repeated under the same conditions to compare the results.

## prototype limitations

- CPU usage and memory usage are read from the computer running the server. CPU temperature requires LibreHardwareMonitor with WMI enabled; if no compatible sensor is available, the dashboard displays N/A. These are host-computer readings, not room temperature.
- The failure switch simulates service unavailability; it is not a real network disconnection.
- The CDN option needs internet access. If the CDN is unreachable, select Local origin.
- HTTP/2 and HTTP/3 depend on Caddy, browser support and UDP/network configuration. Verify the actual negotiated protocol in DevTools.
- The evaluation CSV contains observations from the current browser session. Controlled multi-run results and a final comparison table still need to be collected.
