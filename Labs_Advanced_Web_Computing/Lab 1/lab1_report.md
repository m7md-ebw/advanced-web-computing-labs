# Lab 1: HTTP/2 vs HTTP/3

**Student:** Mohammed Alibweini  
**Course:** Advanced Web Computing  
**Lab:** Lab 1 – HTTP/2 vs HTTP/3

## Objective

The objective of this lab was to compare HTTP/2 and HTTP/3 when loading the same web page under different network conditions. The experiment focused on page load time (PLT) and time to first byte (TTFB). It also aimed to observe whether HTTP/3 provides a noticeable benefit when network conditions become slower or less reliable.

## Method

I created a small website containing an HTML page, a CSS file, a JavaScript file and three images. This gave the browser several resources to request when loading the page.

The website was served locally on Windows using Caddy v2.11.9 over HTTPS at `https://localhost`. Caddy was configured to support HTTP/2 and HTTP/3. I used Brave DevTools to observe the protocol and measure the page loading results.

Brave did not consistently select HTTP/3 by itself during the initial tests. To make the protocol comparison clear, I used separate browser launch commands: one profile with QUIC disabled for HTTP/2, and another with QUIC enabled and HTTP/3 forced for localhost. I checked the Protocol column in the Network panel to confirm the protocol used for the requests.

For each test, I kept **Disable cache** enabled in the Network panel. I also measured the page's overall Load value as PLT and measured TTFB from the main document request (`localhost`) under Timing, using the “Waiting for server response” value. Each protocol and condition was repeated five times.


Three network conditions were tested:

- **Normal:** no additional network throttling.
- **3G:** Brave DevTools' 3G network throttling profile.
- **Lossy:** a custom profile with 1400 kbit/s download, 675 kbit/s upload, 100 ms latency, 2% packet loss and packet queue length 0. Packet reordering was disabled.

The website was hosted locally, so the network profiles were applied through browser DevTools rather than using a real mobile or internet connection.

## Results

The table shows the average of five runs for each protocol and condition. PLT and TTFB are reported in milliseconds.

| Condition | Protocol | Average PLT (ms) | Average TTFB (ms) |
| :-- | :-- | --: | --: |
| Normal | HTTP/2 | 111.0 | 2.21 |
| Normal | HTTP/3 | 87.8 | 2.05 |
| 3G | HTTP/2 | 8180 | 2040 |
| 3G | HTTP/3 | 7900 | 2026 |
| Lossy | HTTP/2 | 1390 | 126.48 |
| Lossy | HTTP/3 | 1380 | 125.45 |

The individual measurements are saved in `results.csv`.

## Analysis

HTTP/3 had a lower average page load time in all three test conditions, but the size of the difference changed depending on the network.

Under normal conditions, HTTP/3 loaded the page in 87.8 ms compared with 111.0 ms for HTTP/2. This is about a 21% lower average PLT. Under the 3G profile, HTTP/3 averaged 7.90 seconds compared with 8.18 seconds for HTTP/2, a difference of about 3.4%. Under the lossy profile, the results were almost the same: 1.380 seconds for HTTP/3 and 1.390 seconds for HTTP/2, a difference of less than 1%.

The TTFB results were also very close. The difference between the protocols was small in all conditions. This suggests that, in this local test, the main difference in total page loading time was not explained by a large change in the initial server response time.

The results show that HTTP/3 was faster in these measurements, especially in the normal condition. However, the improvement was small under the throttled and lossy conditions. The experiment therefore does not show that HTTP/3 will always be much faster than HTTP/2. Its advantages can depend on the network, the page and the connection.

## Limitations

The website was hosted on the same computer as the browser. The 3G and packet-loss conditions were simulated using DevTools, not tested over a real mobile network or a remote server. Local hosting also produced very small TTFB values in the normal condition, so these values should not be treated as typical internet response times.

The experiment used one small page and five runs for each protocol and condition. Results could be different with a larger website, a remote server, more users or a different network. The browser also needed specific launch options to make the HTTP/2 and HTTP/3 comparison reliable.

## Conclusion

In this experiment, HTTP/3 had a lower average page load time than HTTP/2 in all three conditions. The largest difference appeared under normal conditions, while the results were nearly identical under the lossy profile. TTFB was similar for both protocols.

The experiment helped demonstrate how to verify the protocol in browser DevTools and compare page loading under different network conditions. Based on these results, HTTP/3 showed a performance improvement in this setup, but the improvement was not large in every condition.

