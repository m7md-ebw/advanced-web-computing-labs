# Lab 8: Timeouts, Retries, and Fallback

**Student:** Mohammed Alibweini  
**Course:** Advanced Web Computing  
**Lab:** Lab 8 - Timeouts, Retries, and Fallback

## Objective

This lab tests whether a JavaScript client becomes more reliable when it uses a timeout, retries a failed request up to three times, and shows the last successful result as a fallback.

## Method

The Python server returned a temporary error for about 30% of requests. The browser client tested 20 requests in two normal-network modes:

1. Plain requests without protection.
2. Protected requests with a one-second `AbortController` timeout, up to three retries, and a last-successful-result fallback.

Each mode was tested ten times on the normal network. The client measured fresh successes, failures, retries, fallbacks, and average request time. A second test used Chrome DevTools with the network condition set to Offline.

## Normal-network results

| Mode | Average fresh successes | Average failures | Average retries | Average fallbacks | Average time (ms) | Fresh completion rate |
|---|---:|---:|---:|---:|---:|---:|
| Plain | 13.80 | 6.20 | 0.00 | 0.00 | 159.11 | 69.00% |
| Protected | 19.80 | 0.20 | 8.80 | 0.20 | 255.38 | 99.00% |

Across the ten plain runs, there were 138 fresh successes and 62 failures. The protected runs produced 198 fresh successes and two failures. The two failed protected requests used an older successful result as a fallback, so a result was displayed for all 200 protected requests.

Protected mode increased the fresh completion rate from 69% to 99%. The average number of failed requests fell by 96.77%. The average time increased from 159.11 ms to 255.38 ms because some requests needed extra attempts.

## Offline results

The following results were recorded with Chrome DevTools set to Offline. The first plain and protected rows are the primary comparison. Additional rows are repeated observations from the same Offline session. All individual Offline observations are also saved in `offline_results.csv`.

| Mode | Requests | Fresh successes | Failures | Retries | Fallbacks | Average time (ms) |
|---|---:|---:|---:|---:|---:|---:|
| Plain | 20 | 0 | 20 | 0 | 0 | 4.08 |
| Protected | 20 | 0 | 20 | 60 | 0 | 188.71 |

Repeated Offline observations were 4.04, 4.09, 3.90, 4.01, 3.97, and 4.13 ms for plain requests, and 185.55 ms for one additional protected run. All Offline runs had zero fresh successes. The protected client used all three retries for each of the 20 requests, producing 60 retries. No fallback was available because no successful result had been saved before the Offline test began.

## Analysis

Timeouts and retries improved reliability when the server produced temporary failures. Protected mode achieved a 99% fresh completion rate compared with 69% for plain requests. It also reduced the average failures from 6.2 to 0.2 per run.

The protection could not create a fresh result while the browser was completely Offline. It waited for the retry limit and can display a saved older result if one exists from an earlier successful request. In the recorded Offline run, no previous result was available, so the fallback count was zero. The page now displays the saved response in a separate fallback area when fallback is used.

The main cost of protection was time. Protected requests averaged 255.38 ms on the normal network compared with 159.11 ms for plain requests. Applications should use retries when temporary failures are likely and when a small delay is acceptable. A fallback is useful only when older data is acceptable and a previous successful result has been saved.

## Conclusion

This lab tested timeouts, retries, and fallback in a JavaScript client. Protected mode handled temporary server failures better than plain requests, increasing the fresh completion rate from 69% to 99%. However, retries increased the average request time. When the browser was Offline, retries could not produce fresh results, and fallback was unavailable because no earlier successful result had been saved.

## Limitations

The server and client were on the same computer for the normal-network experiment, so it did not represent real Internet delay. The random failure rate and the number of requests were also small compared with a production test. The Offline test was performed in one browser session. More repetitions and different network conditions would provide stronger evidence.
