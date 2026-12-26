# Lab 1 – HTTP/2 vs HTTP/3

This project compares HTTP/2 and HTTP/3 by loading the same multi-resource webpage under normal, 3G and lossy network conditions.

## Files

- `Caddyfile` – Caddy server configuration.
- `caddy.exe` – Caddy server executable (download separately; see installation below).
- `index.html` – webpage.
- `style.css` – page styling.
- `script.js` – page JavaScript.
- `images/` – three images loaded by the page.
- `results.csv` – five PLT and TTFB measurements for each protocol and network condition.
- `lab1_report.md` – experiment report.

## Requirements

- Windows.
- Caddy for Windows (the experiment used v2.11.9).
- Brave browser.
- The project files in the same folder structure used during the experiment.

## 1. Install Caddy and start the server

Caddy is not included in this ZIP. Download the Windows AMD64 standard binary from the [official Caddy download page](https://caddyserver.com/download). Extract it, rename the executable to `caddy.exe` if needed, and copy it into the Lab 1 project folder beside `Caddyfile`. The experiment used Caddy v2.11.9.

Open Command Prompt in the Lab 1 project folder (the folder containing `Caddyfile` and `caddy.exe`).

Run:

```cmd
caddy run
```

Keep this Command Prompt window open while testing. The website should be available at:

`https://localhost`

The Caddy configuration used for the experiment was:

```caddy
localhost {
    bind 127.0.0.1 ::1
    root * .
    file_server
}
```

If this is the first run on the computer and the local Caddy certificate has not been trusted, run the following once from the project folder in an elevated Command Prompt:

```cmd
caddy trust
```

Then start the server again with `caddy run`.

## 2. Open DevTools

Open Brave and visit `https://localhost`. Open DevTools with **F12**, then select the **Network** tab.

- Enable the **Protocol** column if it is not visible.
- Check **Disable cache**.
- Keep the Network panel open while loading the page.
- The page should request the HTML document, CSS, JavaScript and three images.

## 3. Test HTTP/2

Close existing Brave processes first:

```cmd
taskkill /F /IM brave.exe /T
```

Launch Brave with QUIC disabled:

```cmd
"C:\Program Files\BraveSoftware\Brave-Browser\Application\brave.exe" --user-data-dir="C:\BraveH2Profile" --disable-quic https://localhost
```

Open DevTools → Network and reload the page. Check that the Protocol column shows `h2` for the page resources.

## 4. Test HTTP/3

Close Brave processes first:

```cmd
taskkill /F /IM brave.exe /T
```

Launch a separate temporary profile with QUIC enabled and HTTP/3 forced for localhost:

```cmd
"C:\Program Files\BraveSoftware\Brave-Browser\Application\brave.exe" --user-data-dir="%TEMP%\brave-h3" --enable-quic --origin-to-force-quic-on=localhost:443 --ignore-certificate-errors https://localhost
```

Open DevTools → Network and reload the page. Check that the Protocol column shows `h3` for the page resources.

The separate profiles and launch options were used because Brave did not consistently choose HTTP/3 automatically during the original testing.

## 5. Apply network conditions

Use the Network throttling control in DevTools.

- **Normal:** select No throttling.
- **3G:** select the 3G profile used during the experiment.
- **Lossy:** create/select a custom profile with:
  - Download: `1400` kbit/s
  - Upload: `675` kbit/s
  - Latency: `100` ms
  - Packet loss: `2%`
  - Packet queue length: `0`
  - Packet reordering: unchecked

Use the same network profile for HTTP/2 and HTTP/3.

## 6. What to measure

For each protocol and network condition, reload the page five times.

**Page Load Time (PLT):**
- Use the overall **Load** value at the bottom of the Network panel after the page finishes loading.

**Time to First Byte (TTFB):**
- Select the main document request named `localhost`.
- Open **Timing**.
- Record **Waiting for server response**.

Do not use an individual image's load time as the page load time. Record the overall page Load value and the main document's Waiting for server response value.

The measurements from the five runs are already saved in `results.csv`. The report contains the averages and discussion.

## 7. Stop the server

Return to the Command Prompt running Caddy and press:

```text
Ctrl + C
```

## Possible issues that i have faced

- **Page does not open:** make sure Caddy is running and that the terminal is in the folder containing `Caddyfile`.
- **404 error:** check that `index.html`, `style.css`, `script.js` and the `images` folder are in the project root with the expected names.
- **Certificate warning:** run `caddy trust` from an elevated Command Prompt, then restart Caddy. The HTTP/3 launch command also uses `--ignore-certificate-errors` for its temporary test profile.
- **HTTP/3 shows as h2:** close all Brave processes and launch it with the HTTP/3 command above. Check the Protocol column after reloading.
- **Protocol column is missing:** right-click the Network table headings and enable Protocol.
- **Measurements look different:** make sure Disable cache is checked and the same throttling profile is used for both protocols.
