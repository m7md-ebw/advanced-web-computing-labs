# Lab 8: Timeouts, Retries, and Fallback

This lab tests whether a JavaScript client becomes more reliable when it uses a timeout, retries a failed request up to three times, and displays the last successful result as a fallback.

## Files

- `server.py` is a small Python server. It returns an error for about 30% of API requests.
- `index.html` is the test page.
- `client.js` sends the requests and measures the results.
- `results.csv` contains the ten normal-network runs for each mode.
- `offline_results.csv` contains the recorded Offline observations for both modes.
- `lab8_report.md` is the completed short report.

## Requirements

- Python 3
- A web browser such as Chrome or Edge

No extra Python packages are required.

## Run the project

1. Open Command Prompt.
2. Change to this folder. For example:

```text
cd C:\path\to\lab8-timeouts-retries
```

3. Start the server:

```text
py server.py
```

4. Open this address in the browser:

```text
http://localhost:8000/index.html
```

5. Click **Run 20 plain requests**.
6. Click **Run 20 protected requests**.
7. The page adds a row for each test. If a protected request still fails after retries and an earlier successful response exists, the saved response appears in the **Fallback result** area.
8. To test Offline behavior, open DevTools (`F12`) → Network, select **Offline**, and run both tests again. Return the network setting to **No throttling** afterward.
9. Stop the server with `Ctrl+C` in Command Prompt.

## Measurements

Record these values for every run:

- Number of requests
- Fresh successful responses
- Failed requests
- Number of retries
- Number of fallbacks
- Average request time

## Measured result

In the larger recorded dataset, each mode was tested ten times. Plain requests achieved a 69.00% fresh completion rate with 6.20 failures per run on average. Protected requests achieved a 99.00% fresh completion rate with 0.20 failures per run on average. The protected mode took 255.38 ms on average compared with 159.11 ms for plain requests because it used extra attempts.

The complete normal-network and Offline measurements are in `results.csv`, `offline_results.csv`, and `lab8_report.md`. The Offline CSV labels the main comparison and additional observations separately.
