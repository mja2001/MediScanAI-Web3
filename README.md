# MediScan RT

**On-device medical imaging triage for QNX-powered edge devices.**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Base44-blue)](https://snobbish-med-scan-flow.base44.app/)
[![Hackathon](https://img.shields.io/badge/QNX%20Global%20Hackathon-Edge%20AI-orange)](https://qnx.devpost.com)

MediScan RT delivers a fast, structured first read of medical scans (e.g., chest radiographs) **entirely on-device**. No network required for inference. Image data never leaves the device.

Ideal for clinics without radiologists, field settings with unreliable connectivity, and environments where privacy and latency are critical.

## The Problem

The bottleneck in medical imaging is not the scanner — it is everything after it.

- **Radiologist gap**: Scans in district clinics can wait days for interpretation.
- **Uplink gap**: Cloud models fail where bandwidth, uptime, or accounts are missing.
- **Consent gap**: Uploading patient scans creates privacy and regulatory friction.

MediScan RT targets the first five minutes after a scan: a structured, explainable triage that helps decide treat / wait / refer.

## Pipeline

One device. Four steps. Zero round trips.

1. **Capture** — Frame grab from sensor, normalized and windowed locally.
2. **Infer** — Quantized ONNX model on ARM SoC + NPU under QNX real-time scheduler.
3. **Explain** — Structured triage card: quality check, findings + per-finding confidence, escalation flag.
4. **Escalate** — Text summary and decision only leave the device. Never the image.

## Tech Stack

| Component | Technology |
|-----------|------------|
| OS | QNX Neutrino RTOS (hard real-time) |
| Compute | ARM SoC with on-die NPU |
| Runtime | Quantized ONNX graph |
| Output | Structured triage card (text) |
| Data | Local-only image store |

## Design Targets

- **< 300 ms** end-to-end inference
- **0 bytes** of image data off-device
- **≤ 4 GB** memory footprint

## Live Demo

Upload a chest radiograph (PNG/JPG) to see the simulated triage card:

**https://snobbish-med-scan-flow.base44.app/**

The web demo simulates the on-device output. On the target hardware, everything runs locally.

## Project Status

Research prototype submitted to the **QNX Global Hackathon — Edge AI challenge**.

This repository contains source notes, architecture, model guidance, and build instructions for the edge pipeline.

## Getting Started

```bash
# Clone the repo
git clone https://github.com/mja2001/MediScan-Edge.git
cd MediScan-Edge

# See architecture and build notes
cat docs/ARCHITECTURE.md
```

## License

MIT — see [LICENSE](LICENSE)

---

**MediScan RT** · Built for the edge · QNX Neutrino · Privacy by design
