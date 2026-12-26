# Lab 3: CDN and Edge vs Single Server

**Student:** Mohammed Alibweini  
**Course:** Advanced Web Computing  
**Lab:** Lab 3 - CDN and Edge vs Single Server

## Objective

This experiment compares the loading time of the same JavaScript file from a public CDN and a single remote origin server. The file was Lodash 4.17.21. The CDN was jsDelivr, and the origin was hosted on PythonAnywhere.

## Method

The file was loaded from these two URLs:

- **Origin:** `https://m7mdy.pythonanywhere.com/lab3/lodash.min.js`
- **CDN:** `https://cdn.jsdelivr.net/npm/lodash@4.17.21/lodash.min.js`

I used Brave Developer Tools with the browser cache disabled. I recorded the request Duration ten times for each source and checked the response headers. I also used `ping` and `traceroute` in Windows Command Prompt to compare the network routes.

## Results

**Request duration (ms)**

| Run | PythonAnywhere origin | jsDelivr CDN |
|---:|---:|---:|
| 1 | 824.20 | 419.16 |
| 2 | 725.21 | 279.26 |
| 3 | 447.90 | 375.26 |
| 4 | 378.40 | 114.82 |
| 5 | 367.29 | 170.69 |
| 6 | 1430.00 | 186.65 |
| 7 | 407.37 | 517.52 |
| 8 | 398.42 | 329.95 |
| 9 | 818.65 | 922.93 |
| 10 | 427.13 | 185.11 |
| **Average** | **622.46** | **350.14** |

The CDN average was about **43.7% lower** than the origin average. However, the CDN was not faster in every run.

**Network results**

| Measurement | PythonAnywhere | jsDelivr |
|---|---:|---:|
| Average ping | 161 ms | 94 ms |
| Destination hop | 14 | 10 |
| Packet loss | 0% | 0% |

The jsDelivr response showed `x-cache: HIT, HIT`, an `age` value, and Brotli compression. The PythonAnywhere response returned status 200 and used gzip compression; no `x-cache` or `cf-cache-status` header was observed. These header checks were made separately from the timed runs, so they do not show the cache state of every measurement.

## Analysis

The CDN had a lower average loading time and ping in these tests. A CDN can keep copies of files on edge servers in different locations, allowing users to receive content from a server that may be closer to them. A cache hit can also avoid fetching the file again from the original server. This helps explain the lower average time measured for jsDelivr.

A CDN may serve outdated content if its cached copy is not updated after the original file changes. Users may continue receiving the old version until the cache expires or is cleared. Using versioned file URLs and proper cache invalidation helps avoid this problem.

## Limitations and Conclusion

The two URLs were independent services; PythonAnywhere was not configured as the origin behind jsDelivr. The test used one file, one browser, and one network connection, so the results may differ under other conditions. The services also used different compression methods, and the cache headers were not recorded for every timed run.

In this test, jsDelivr loaded the file faster on average than PythonAnywhere: **350.14 ms compared with 622.46 ms**. The ping and header observations also support the benefit of CDN delivery in this case.

## References

1. [Lodash source repository](https://github.com/lodash/lodash)
2. [Lodash 4.17.21 on jsDelivr](https://cdn.jsdelivr.net/npm/lodash@4.17.21/lodash.min.js)
3. [Lodash file on PythonAnywhere](https://m7mdy.pythonanywhere.com/lab3/lodash.min.js)
