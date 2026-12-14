# Results

Raw results, one JSON file per run, exactly as `run-bench.mjs` wrote them, plus a review of every answer.

| File | What it is |
|---|---|
| `Qwen2.5-0.5B-Instruct-q4-cpu.json` | Raw run, 15 answers with timings (laptop, CPU only, 13 to 14 Dec 2026) |
| `Qwen2.5-1.5B-Instruct-q4-cpu.json` | Raw run, 15 answers with timings (same laptop, same night) |
| `grade_output.txt` | Output of `node grade.mjs` on both files, as printed on the laptop |
| `HUMAN_REVIEW.md` | Every answer read and judged against the fictional clinic facts |

The JSON files are copied unchanged from the laptop run. SHA-256:

- `a7d2e63e1b08e9b559420f78b729a54c122af6f3e8c9d24372e1f58fdc3471f0` Qwen2.5-0.5B-Instruct-q4-cpu.json
- `0b42a7a547b3506e33f380feedfb0c72c086410cbc6d99a57b9caa37ccd42881` Qwen2.5-1.5B-Instruct-q4-cpu.json
