# Lab 6: JavaScript and WebAssembly

This project compares JavaScript and WebAssembly using the same grayscale image-processing operation. The WebAssembly module is compiled from C++ using Emscripten.

## Files

- `index.html` - the browser page.
- `client.js` - JavaScript processing and benchmark code.
- `grayscale.cpp` - the grayscale function written in C++.
- `grayscale.wasm` - the compiled WebAssembly module.
- `README.md` - project instructions.
- `lab6_report.md` - the lab report.
- `results.csv` - benchmark results downloaded from the page.

## Requirements

- Windows
- A modern web browser (the tests were run in Brave).
- Python 3 to serve the files locally.
- Emscripten is needed only if you want to rebuild the WebAssembly module. The SDK is not included in this project folder.

You do not need to install Emscripten or compile the project just to run it. The compiled `grayscale.wasm` file is already included.

## How to run

1. Open the project folder in File Explorer.
2. Click the folder address bar, type `cmd`, and press Enter.
3. Run:

   ```cmd
   py -m http.server 8000
   ```

4. Open `http://localhost:8000` in Brave.
5. Wait until the page shows that the WebAssembly module has loaded.
6. Use the benchmark button to run the tests.
7. Download the generated `results.csv` file if needed.

Keep the Command Prompt window open while using the page. Press `Ctrl+C` in that window to stop the server.

Do not open `index.html` by double-clicking it. Use the local server so the browser can load the WebAssembly module correctly.

## Installing Emscripten and rebuilding the WebAssembly module (optional)

Only follow these steps if you want to compile `grayscale.cpp` again. The included `grayscale.wasm` is enough to run the lab.

1. Install [Git for Windows](https://git-scm.com/download/win) if it is not already installed.
2. Open Command Prompt and download the official Emscripten SDK repository:

   ```cmd
   cd %USERPROFILE%
   git clone https://github.com/emscripten-core/emsdk.git
   cd emsdk
   ```

3. Install and activate the latest SDK:

   ```cmd
   emsdk.bat install latest
   emsdk.bat activate latest
   call emsdk_env.bat
   ```

4. In the same Command Prompt window, change to the Lab 6 project folder and compile:

   ```cmd
   cd "C:\path\to\Lab 6"
   emcc grayscale.cpp -O3 -o grayscale.wasm -s STANDALONE_WASM=1 -s EXPORTED_FUNCTIONS="['_grayscale']" -Wl,--no-entry
   ```

The official installation guide is available at [Emscripten download and installation](https://emscripten.org/docs/getting_started/downloads.html). The commands above use the Windows `.bat` versions of the SDK tools.

## Benchmark

The benchmark uses four input sizes: 256×256, 512×512, 1024×1024, and 2048×2048 pixels. Each size is tested with three warm-up runs and fifteen measured runs.

The page records:
- JavaScript processing time.
- WebAssembly computation time without memory transfer.
- WebAssembly total time, including memory transfer.

The Python server only serves the files. The JavaScript and WebAssembly processing runs inside the browser.

## Results

| Image size | Pixels | JavaScript avg (ms) | WASM compute avg (ms) | WASM total avg (ms) |
| :-- | --: | --: | --: | --: |
| 256×256 | 65,536 | 1.073 | 0.307 | 0.580 |
| 512×512 | 262,144 | 4.440 | 1.173 | 2.200 |
| 1024×1024 | 1,048,576 | 17.327 | 4.873 | 8.580 |
| 2048×2048 | 4,194,304 | 68.820 | 19.533 | 34.687 |
