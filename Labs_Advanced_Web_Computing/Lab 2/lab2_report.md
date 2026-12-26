# Lab 2: REST, SSE and WebSockets

**Student:** Mohammed Alibweini  
**Course:** Advanced Web Computing
**Lab:** Lab 2 - REST, SSE and WebSockets


## Objective

This lab compares three techniques: REST, Server Sent Events and WebSockets for when sending updates from a sensor to a browser.

## Method

The experiment was implemented using Python with the aiohttp library for the server, and HTML and JavaScript for the browser page. It was tested locally using a web browser. Each test was repeated three times, with ten unique updates collected in each run.

The server produced one new sensor update every second. Each method collected ten updates.

The update age was measured when the data arrived at the browser. It shows how old the sensor reading was at that time. It is not exact one-way network latency.

The payload size is the approximate size of the JSON data. It does not include all network overhead. The individual measurements from the three runs are saved in `results.csv`.

## Results

| Method | Updates | Average age (ms) | Payload bytes | Network bytes | Requests/connections |
|---|---:|---:|---:|---:|---:|
| REST | 10 | 298.7 | 1095 | 4.13 KB | 18.7 requests |
| SSE | 10 | 0.9 | 586.7 | 1.0 KB | 1 connection |
| WebSocket | 10 | 0.9 | 586.7 | not recorded | 1 connection |

REST connections were not measured because the browser may reuse its underlying connection. The application counted an average of 18.7 REST requests.

The actual WebSocket network traffic was not recorded. The approximate JSON payload size was 587 bytes.

## Analysis

REST had the highest average update age in this test. This happened because it checks the sensor at intervals, so it can receive a reading that has already been available for some time. It also created 19 HTTP requests.

SSE and WebSockets both used one persistent connection. Their average update ages were close to 1 ms in this local test. They also had lower approximate payload sizes than REST.

REST is simple and can work well for occasional updates. SSE is suitable when the server mainly sends updates to the browser. WebSockets are suitable when both the browser and server need real-time communication.

## Conclusion

SSE and WebSockets had almost the same average update age in the three tests. REST had a higher average age because it checks for updates at intervals instead of receiving them directly. It also made more requests.

For continuous updates from the server to the browser, SSE is a suitable choice. WebSockets are more suitable when communication is needed in both directions. REST polling is still useful when updates are only needed occasionally.
