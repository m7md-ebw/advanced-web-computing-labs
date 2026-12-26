# Lab 6: JavaScript and WebAssembly Performance

**Student:** Mohammed Alibweini  
**Course:** Advanced Web Computing  
**Lab:** Lab 6 - WebAssembly

## Objective

This experiment compares the time needed by JavaScript and WebAssembly to perform the same grayscale image-processing operation. Different image sizes are tested to see how processing time changes and whether WebAssembly remains faster after including data transfer.

## Method

The experiment was implemented as a web page using HTML and JavaScript. The grayscale operation was written in JavaScript and C++, then compiled to WebAssembly using Emscripten 7.0.5. Both versions process the same pixel data. They convert the red, green, and blue channels to grayscale while leaving the alpha channel unchanged.

The tests were run in the Brave browser on Windows. Four image sizes were used: 256×256, 512×512, 1024×1024, and 2048×2048 pixels. Each size had three warm-up runs followed by fifteen measured runs. The average time was recorded.

Three values were measured:
- JavaScript processing time.
- WebAssembly computation time, without memory transfer.
- WebAssembly total time, including copying the data into and out of WebAssembly memory.

The project was served locally using Python's built-in HTTP server. The server only delivered the project files; the processing itself ran in the browser.

## Results

| Image size | Pixels | JavaScript avg (ms) | WASM compute avg (ms) | WASM total avg (ms) |
| :-- | --: | --: | --: | --: |
| 256×256 | 65,536 | 1.073 | 0.307 | 0.580 |
| 512×512 | 262,144 | 4.440 | 1.173 | 2.200 |
| 1024×1024 | 1,048,576 | 17.327 | 4.873 | 8.580 |
| 2048×2048 | 4,194,304 | 68.820 | 19.533 | 34.687 |

## Analysis

The processing time increased as the image size increased for both versions. This is expected because larger images contain more pixels to process.

WebAssembly was faster than JavaScript at all four sizes. When memory transfer is included, WebAssembly took about 46–50% less time than JavaScript. For the largest image, JavaScript took 68.820 ms, while WebAssembly took 34.687 ms in total. This is almost twice as fast.

The WebAssembly total time was higher than its computation-only time. This shows that copying data between JavaScript and WebAssembly memory adds extra time. The transfer overhead reduced the performance advantage, but WebAssembly was still faster in these tests.

The results show that WebAssembly can improve performance for this type of image processing, especially with larger inputs. However, the result applies to this operation and test environment; it does not mean WebAssembly is always faster for every task.

## Conclusion

This lab compared JavaScript and WebAssembly using the same grayscale operation across four image sizes. The WebAssembly version was compiled from C++ using Emscripten. It was faster in every test, including when memory-transfer time was counted. The transfer added overhead and reduced the performance advantage, but did not remove it. This shows why WebAssembly can be useful for computationally intensive tasks in the browser.

## Limitations

The experiment tested only one operation and one browser. Results may differ with other browsers, hardware, or system conditions. The benchmark measured processing time and memory transfer, but did not include the time needed to download the WebAssembly file or load the page.
