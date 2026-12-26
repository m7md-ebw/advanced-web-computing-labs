# Lab 3: CDN and Edge vs Single Server

This lab compares the delivery of the same Lodash JavaScript file from a public CDN and a separate single origin server.

## Files

- `index.html` is the browser test page.
- `lodash.min.js` is the local Lodash file used for the origin setup.
- `results.csv` contains the measurements.
- `lab3_report.md` is the report.
- `README.md` contains these instructions.

No local Python server is required. The origin file is hosted on PythonAnywhere.

## Requirements

- A web browser such as Brave or Chrome
- Internet access
- Windows Command Prompt for the ping and traceroute tests

## Test URLs

PythonAnywhere origin:

```text
https://m7mdy.pythonanywhere.com/lab3/lodash.min.js
```

jsDelivr CDN:

```text
https://cdn.jsdelivr.net/npm/lodash@4.17.21/lodash.min.js
```

## Run the project

1. Open `index.html` in Brave or another Chromium-based browser.
2. To test the PythonAnywhere origin, open:

```text
index.html?source=origin
```

3. To test the CDN, open:

```text
index.html?source=cdn
```

The page checks that Lodash loads correctly. The actual measurements are taken from the browser Network panel.

## Measurements (DevTools)

1. Open one of the test URLs.
2. Press `F12` to open Developer Tools.
3. Select the **Network** tab.
4. Enable **Disable cache**.
5. Reload the page.
6. Find `lodash.min.js`.
7. Record the **Duration** value.
8. Repeat until there are ten measurements for that source.
9. Repeat the same steps for the other source.

For response headers, select the request and open the **Headers** tab. Check **Response Headers** for cache information such as `x-cache`, `cf-cache-status`, `age`, `cache-control`, `content-encoding`, and `x-jsd-version`.

Do not invent a cache status if the response does not show one.

For ping and route information, run these commands in Command Prompt:

```text
ping m7mdy.pythonanywhere.com
tracert m7mdy.pythonanywhere.com
```

```text
ping cdn.jsdelivr.net
tracert cdn.jsdelivr.net
```

## Measured result

| Source | Average duration |
|---|---:|
| PythonAnywhere origin | 622.46 ms |
| jsDelivr CDN | 350.14 ms |

The CDN average was approximately 43.7% lower than the origin average.

| Measurement | PythonAnywhere | jsDelivr |
|---|---:|---:|
| Average ping | 161 ms | 94 ms |
| Destination hop | 14 | 10 |
| Packet loss | 0% | 0% |

The timed runs did not save a cache status beside each timing. Later CDN checks showed mostly `HIT, HIT` and showed `HIT, MISS` once, but these observations were not matched to the original ten timed runs.
