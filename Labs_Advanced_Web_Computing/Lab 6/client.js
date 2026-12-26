let wasmInstance = null;
let wasmMemory = null;
let latestRows = [];
let selectedImageData = null;
const PIXEL_POINTER = 1024;
const REPETITIONS = 15;
const WARMUP_RUNS = 3;

async function loadWasm() {
    const response = await fetch("grayscale.wasm");
    if (!response.ok) throw new Error("Could not load grayscale.wasm. Run this page through a local web server.");
    const result = await WebAssembly.instantiate(await response.arrayBuffer());
    wasmInstance = result.instance;
    wasmMemory = wasmInstance.exports.memory;
    if (!wasmMemory || !wasmInstance.exports.grayscale) {
        throw new Error("The WebAssembly module does not contain the expected exports.");
    }
    document.getElementById("status").textContent = "WebAssembly module loaded. Ready to test.";
}

function grayscaleJS(pixels) {
    const output = new Uint8ClampedArray(pixels);
    for (let i = 0; i < output.length; i += 4) {
        const gray = Math.round(
            (output[i] * 299 + output[i + 1] * 587 + output[i + 2] * 114) / 1000
        );
        output[i] = gray;
        output[i + 1] = gray;
        output[i + 2] = gray;
    }
    return output;
}

function grayscaleWasm(pixels) {
    const bytes = pixels.length;
    if (PIXEL_POINTER + bytes > wasmMemory.buffer.byteLength) {
        throw new Error("Image is too large for the current WebAssembly memory.");
    }
    const memoryView = new Uint8Array(wasmMemory.buffer);
    memoryView.set(pixels, PIXEL_POINTER);
    wasmInstance.exports.grayscale(PIXEL_POINTER, pixels.length / 4);
    return new Uint8ClampedArray(wasmMemory.buffer, PIXEL_POINTER, bytes).slice();
}

function drawPixels(canvas, imageData) {
    canvas.width = imageData.width;
    canvas.height = imageData.height;
    const context = canvas.getContext("2d");
    context.putImageData(imageData, 0, 0);
}

document.getElementById("imageFile").addEventListener("change", (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const image = new Image();
    image.onload = () => {
        const canvas = document.getElementById("originalCanvas");
        const context = canvas.getContext("2d");
        const scale = Math.min(1, 1200 / image.width, 1200 / image.height);
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        selectedImageData = context.getImageData(0, 0, canvas.width, canvas.height);
        document.getElementById("imageStatus").textContent =
            `Loaded image: ${canvas.width} × ${canvas.height}`;
        URL.revokeObjectURL(image.src);
    };
    image.src = URL.createObjectURL(file);
});

document.getElementById("processJS").addEventListener("click", () => {
    if (!selectedImageData) return alert("Choose an image first.");
    const start = performance.now();
    const pixels = grayscaleJS(selectedImageData.data);
    const elapsed = performance.now() - start;
    const output = new ImageData(pixels, selectedImageData.width, selectedImageData.height);
    drawPixels(document.getElementById("outputCanvas"), output);
    document.getElementById("imageStatus").textContent = `JavaScript processing time: ${elapsed.toFixed(3)} ms`;
});

document.getElementById("processWasm").addEventListener("click", () => {
    if (!selectedImageData) return alert("Choose an image first.");
    if (!wasmInstance) return alert("WebAssembly is still loading.");
    const start = performance.now();
    const pixels = grayscaleWasm(selectedImageData.data);
    const elapsed = performance.now() - start;
    const output = new ImageData(pixels, selectedImageData.width, selectedImageData.height);
    drawPixels(document.getElementById("outputCanvas"), output);
    document.getElementById("imageStatus").textContent = `WebAssembly time including memory transfer: ${elapsed.toFixed(3)} ms`;
});

function makePixels(width, height) {
    const pixels = new Uint8ClampedArray(width * height * 4);
    for (let i = 0; i < pixels.length; i += 4) {
        const pixel = i / 4;
        pixels[i] = (pixel * 17 + 43) % 256;
        pixels[i + 1] = (pixel * 29 + 91) % 256;
        pixels[i + 2] = (pixel * 11 + 157) % 256;
        pixels[i + 3] = 255;
    }
    return pixels;
}

function average(values) {
    return values.reduce((sum, value) => sum + value, 0) / values.length;
}

async function runBenchmark() {
    if (!wasmInstance) throw new Error("WebAssembly has not loaded.");
    const sizes = [256, 512, 1024, 2048];
    const rows = [];
    const status = document.getElementById("status");
    document.getElementById("runBenchmark").disabled = true;
    document.getElementById("downloadCSV").disabled = true;

    for (const size of sizes) {
        status.textContent = `Testing ${size} × ${size}...`;
        await new Promise(resolve => setTimeout(resolve, 30));
        const source = makePixels(size, size);
        const jsTimes = [];
        const wasmKernelTimes = [];
        const wasmTotalTimes = [];

        for (let i = 0; i < WARMUP_RUNS; i++) {
            grayscaleJS(source);
            grayscaleWasm(source);
        }

        for (let i = 0; i < REPETITIONS; i++) {
            let start = performance.now();
            grayscaleJS(source);
            jsTimes.push(performance.now() - start);

            // Copy input before timing the WASM function itself.
            new Uint8Array(wasmMemory.buffer).set(source, PIXEL_POINTER);
            start = performance.now();
            wasmInstance.exports.grayscale(PIXEL_POINTER, source.length / 4);
            wasmKernelTimes.push(performance.now() - start);

            // End-to-end WASM time includes input copy, computation, and output copy.
            start = performance.now();
            const output = grayscaleWasm(source);
            wasmTotalTimes.push(performance.now() - start);
            // Keep the output live so the work cannot be treated as unused.
            if (output.length !== source.length) throw new Error("Unexpected output length.");
        }

        rows.push({
            image_size: `${size}x${size}`,
            pixels: size * size,
            repetitions: REPETITIONS,
            javascript_avg_ms: average(jsTimes),
            wasm_compute_avg_ms: average(wasmKernelTimes),
            wasm_total_avg_ms: average(wasmTotalTimes)
        });
    }

    latestRows = rows;
    showResults(rows);
    document.getElementById("downloadCSV").disabled = false;
    document.getElementById("runBenchmark").disabled = false;
    status.textContent = "Benchmark completed. Download results.csv and keep it for your report.";
}

function showResults(rows) {
    const headers = ["Image size", "Pixels", "JavaScript avg (ms)", "WASM compute avg (ms)", "WASM total avg (ms)"];
    let html = "<table><thead><tr>" + headers.map(h => `<th>${h}</th>`).join("") + "</tr></thead><tbody>";
    for (const row of rows) {
        html += `<tr><td>${row.image_size}</td><td>${row.pixels}</td><td>${row.javascript_avg_ms.toFixed(3)}</td><td>${row.wasm_compute_avg_ms.toFixed(3)}</td><td>${row.wasm_total_avg_ms.toFixed(3)}</td></tr>`;
    }
    html += "</tbody></table><p class='note'>WASM compute time excludes copying pixels into and out of WebAssembly memory. WASM total time includes those transfers.</p>";
    document.getElementById("results").innerHTML = html;
}

document.getElementById("runBenchmark").addEventListener("click", async () => {
    try {
        await runBenchmark();
    } catch (error) {
        document.getElementById("status").textContent = error.message;
        document.getElementById("runBenchmark").disabled = false;
    }
});

document.getElementById("downloadCSV").addEventListener("click", () => {
    const columns = ["image_size", "pixels", "repetitions", "javascript_avg_ms", "wasm_compute_avg_ms", "wasm_total_avg_ms"];
    const lines = [columns.join(",")];
    for (const row of latestRows) lines.push(columns.map(key => row[key]).join(","));
    const blob = new Blob([lines.join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "results.csv";
    link.click();
    URL.revokeObjectURL(url);
});

loadWasm().catch(error => {
    document.getElementById("status").textContent = error.message;
});
