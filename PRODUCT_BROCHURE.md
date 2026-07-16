# Lumina DWDM Simulator — Product Brochure & Feature Catalog

## For use as Netlify website content

---

# Hero Section

## Lumina

### Professional DWDM Network Simulator

Design, simulate, and optimize Dense Wavelength Division Multiplexing networks with an intuitive visual interface, physics-based simulation engine, and real-time network health monitoring.

**Tagline:** _From concept to commissioning — design optical networks with confidence._

**CTA:** Download Free | View Pricing

---

# Product Overview

Lumina is a professional-grade DWDM (Dense Wavelength Division Multiplexing) network simulator built for telecom engineers, network planners, and optical networking students. It provides a visual drag-and-drop canvas where you design networks using real-world shelf-based equipment, then run physics-accurate simulations to validate power budgets, OSNR margins, and fault resilience — before deploying a single fiber.

**Screenshot:** `screenshots/01_main_canvas.jpeg`
_Caption: Lumina's workspace — drag-and-drop shelf equipment, connect with fiber, simulate in one click._

---

# Key Features

---

## 1. Network Design Wizard — Auto-Design in Seconds

Stop spending hours manually placing components. The Network Wizard auto-generates complete, optimized DWDM networks from just a few inputs:

- Set the number of nodes (2-10) and per-span fiber lengths
- Define system capacity (up to 96 wavelengths) and channel spacing (100/50 GHz)
- Configure per-node add/drop channel plans
- Enable client-side distribution (Transponder / Muxponder / Cross-Connect cards)

The wizard automatically:
- Assigns the right shelf types (OTM terminals, OLA amplifiers, ROADM add-drop)
- Calculates optimal EDFA gains compensating all insertion losses
- Validates OSNR and power thresholds
- Runs a full simulation instantly

**Screenshot:** `screenshots/02_network_wizard.jpeg`
_Caption: Configure your network in the wizard — nodes, spans, capacity, and client distribution._

**Screenshot:** `screenshots/04_network_canvas.jpeg`
_Caption: A complete 4-node DWDM network auto-generated and simulated in under 3 seconds._

---

## 2. Shelf-Based Equipment Architecture

Lumina models real-world DWDM equipment using a shelf/chassis paradigm with modular card slots — just like a physical Cisco NCS, Nokia PSS, or Ciena Waveserver.

### Shelf Types
| Shelf | Description |
|-------|-------------|
| **OTM** | Optical Terminal Multiplexer — full TX/RX terminal with MUX, DEMUX, ROADM, Lambda/SFP, client cards |
| **OLA** | Optical Line Amplifier — in-line amplification for long-haul spans |
| **ROADM** | Reconfigurable Add-Drop — wavelength-level add/drop with WSS |
| **REG** | Regenerator — O-E-O signal restoration for ultra-long haul |

### 16 Card Types
| Category | Cards |
|----------|-------|
| Interface | Fiber Interfacing Unit (FIU) |
| Amplification | EDFA Pre-Amp, EDFA Booster |
| Multiplexing | MUX (AWG), DEMUX (AWG) |
| Routing | ROADM (WSS), Optical Switch |
| Transceiver | Lambda/SFP Card |
| Compensation | DCM (Dispersion Compensation) |
| Passive | VOA (Attenuator), Splitter |
| Regeneration | Regenerator (1R/2R/3R) |
| Monitoring | Power Meter |
| **Client** | **Transponder (1:1), Muxponder (N:1), Cross-Connect** |

**Screenshot:** `screenshots/05_shelf_editor.jpeg`
_Caption: The Shelf Editor shows all card slots in an OTM terminal — click any card to configure._

---

## 3. Physics-Based Simulation Engine

Lumina's simulation engine processes signals through each card in sequence, modeling real physical effects:

| Parameter | What Lumina Calculates |
|-----------|----------------------|
| **Optical Power** | dBm at every node, accounting for fiber loss, connector/splice loss, EDFA gain, MUX/DEMUX insertion loss |
| **OSNR** | Cumulative ASE noise tracking through every amplifier stage |
| **BER** | Bit Error Rate derived from OSNR and modulation format |
| **Dispersion** | Chromatic dispersion accumulation with DCM compensation (clamped at zero) |
| **Receiver Sensitivity** | Pass/fail check against transceiver sensitivity thresholds |

### Simulation Features
- **Live Mode** — toggle auto-simulation; every change re-computes in 500ms
- **Per-Channel Analysis** — OSNR per ITU-T C-band channel (C1-C44)
- **Power Budget Report** — waterfall analysis from TX to RX with margin calculations
- **VOA Recommendations** — automatic attenuation suggestions when margins are excessive

**Screenshot:** `screenshots/08_signal_analyzer_osnr.jpeg`
_Caption: Signal Analyzer showing OSNR across all nodes — green bars indicate healthy margins._

**Screenshot:** `screenshots/09_osnr_per_channel.jpeg`
_Caption: Per-channel OSNR across the full C-band — color-coded for instant health assessment._

---

## 4. Real-Time Health Dashboard & Alarms

Lumina's alarm system is fully **reactive** — alarms compute automatically whenever simulation results change, without opening any dashboard.

### Alarm Types (18 conditions monitored)
| Category | Alarms |
|----------|--------|
| Power | Loss of Signal, Low Power, Power Degradation, **Receiver Overload** |
| OSNR | Critical OSNR, Low OSNR |
| BER | Critical BER, Elevated BER |
| Equipment | Amplifier Failure, Amplifier Degraded |
| Fiber | Fiber Cut, Span Loss High, No Signal |
| Dispersion | High Dispersion |
| Client | **Unconfigured Lambda** (lambdas without client port mapping) |

### Dashboard Metrics
- **Health Score** — percentage of healthy nodes
- **Active Alarms** — count with Critical/Major/Minor/Warning breakdown
- **Avg Power** — network-wide average optical power
- **Min OSNR** — weakest link in your network
- **Event Log** — full chronological alarm history with ACK workflow

**Screenshot:** `screenshots/06_health_dashboard.jpeg`
_Caption: Health Dashboard showing 75% health score, active alarms with receiver overload detected, and one-click acknowledge._

---

## 5. Fault Injection & Resilience Testing

Test your network before you build it. Inject faults and see exactly how your design holds up:

| Fault Type | What It Simulates |
|------------|------------------|
| **Fiber Cut** | Complete signal loss on a span (both A & B fibers) |
| **Amplifier Failure** | EDFA gain reduced or eliminated (0-100% severity) |
| **Power Degradation** | Additional loss on a span (aging, bending) |
| **High BER** | Increased bit errors from noise/dispersion |

### After Injection
- Power Budget Report updates instantly
- Signal Analyzer warnings update in real-time
- Canvas nodes show visual indicators: **FAIL** / **DEGR** / **NO SIG** badges with red/yellow glow
- Protection recommendations generated automatically

**Screenshot:** `screenshots/11_fault_injection.jpeg`
_Caption: Fault Injection panel — choose from 4 fault types, select a location, and analyze impact instantly._

---

## 6. Client-Side Distribution

Map client signals to line-side wavelengths with professional-grade client equipment:

| Card | Function | Mapping |
|------|----------|---------|
| **Transponder (TP)** | Single client signal | 1 client -> 1 lambda (1:1) |
| **Muxponder (MXP)** | Aggregated client signals | N clients -> 1 lambda (N:1) |
| **Cross-Connect (XC)** | Visual port mapper | Drag-and-drop client-to-lambda assignment |

### Client Port Types Supported
GbE, 10GbE, 100GbE, STM-1, STM-4, STM-16, STM-64, OC-3, OC-12, OC-48, OC-192

### Cross-Connect Mapper
A visual drag-and-drop interface where you map transponder/muxponder ports on the left to lambda channels on the right. Includes **Auto-Map** for one-click assignment.

---

## 7. Power Budget Calculator

A standalone interactive tool for quick link budget calculations — no network required:

- **6 adjustable parameters** via sliders: Tx Power, Fiber Length, Attenuation, Splice Loss, Rx Sensitivity, Safety Margin
- **LINK PASS / LINK FAIL** verdict with margin
- **Signal Power vs Distance** chart showing power decay
- **Loss Breakdown** chart
- **Formula Reference** with live computation

**Screenshot:** `screenshots/07_power_calculator.jpeg`
_Caption: Standalone Power Budget Calculator — instantly see if your link passes with interactive sliders and charts._

---

## 8. OTN Trace Monitoring & Auto-Discovery

Full ITU-T G.709 SAPI/DAPI trace byte management:

- **Trail Trace Monitor** — per-channel TX/RX trace byte validation with color-coded status (green=match, red=mismatch)
- **Auto-Discovery** — automatically detects TX/RX pairs using topology analysis
- **Auto-Configure** — one-click generation of SAPI/DAPI defaults from node labels
- **Per-Channel View** — ADD/DROP badges, editable trace bytes, peer trace visibility

---

## 9. Protection & Restoration Analysis

| Scheme | Analysis |
|--------|----------|
| **ASON** | Optical/Electrical ASON, 1+1, 1:1, Mesh, SNCP Ring |
| **SNCP Ring** | East/west direction analysis with switchover criteria |
| **MS-SPRING** | 2-fiber/4-fiber ring with span/ring switching |
| **Restoration Timing** | Phase-by-phase breakdown with ITU-T G.841 compliance check (50ms target) |

---

## 10. Additional Analysis Tools

| Tool | Description |
|------|-------------|
| **Spectrum Analyzer** | View per-channel power and OSNR across 44 C-band channels |
| **Channel Loading** | Capacity planning with OOK, QPSK, 8-QAM, 16-QAM, 64-QAM modulation |
| **Configuration Comparison** | Side-by-side comparison of 2-5 network configurations |
| **Topology Templates** | Quick-start with Ring, Linear, Mesh, or Star topologies |
| **ITU-T Wavelength Grid** | Full G.694.1 C-band reference (100/50/12.5 GHz) |

---

## 11. Built-In Knowledge Base

50 searchable reference articles across 5 categories — learn while you design:

| Category | Articles | Topics |
|----------|----------|--------|
| Components | 13 | Every optical component explained with parameters |
| Physics & Concepts | 9 | Attenuation, dispersion, OSNR, BER, ASE, dBm |
| Standards & Protocols | 4 | ITU-T G.694.1, G.652, G.709/OTN, DWDM |
| Protection & Resilience | 6 | ASON, SNCP, MS-SPRING, fault injection |
| Lumina Features | 18 | Step-by-step guides for every tool |

**Screenshot:** `screenshots/12_knowledge_base.jpeg`
_Caption: Built-in Knowledge Base with 50 articles — search any topic and learn while you design._

---

## 12. Project Management

- **Save** networks to revisit later
- **Load** previous designs instantly
- **New Project** to start fresh
- Full topology preservation (nodes, edges, card configurations, simulation state)

---

# Standards Compliance

Lumina implements calculations according to these international standards:

| Standard | Coverage |
|----------|----------|
| ITU-T G.694.1 | DWDM frequency grid (C-band, 100/50 GHz spacing) |
| ITU-T G.652D | Standard single-mode fiber parameters |
| ITU-T G.709 | OTN frame structure, SAPI/DAPI trace bytes |
| ITU-T G.841 | Protection switching (50ms compliance target) |
| ITU-T G.873.1 | Optical linear protection |

---

# Technical Specifications

| Specification | Value |
|---------------|-------|
| Max Nodes | Unlimited (Pro/Enterprise) |
| Max Wavelengths | 96 per system (100/50 GHz grid) |
| Shelf Types | 4 (OTM, OLA, ROADM, REG) |
| Card Types | 16 (including client-side TP, MXP, XC) |
| Client Port Types | 11 (GbE through OC-192) |
| C-Band Channels | 44 (100 GHz) / 88 (50 GHz) |
| Simulation Parameters | Power, OSNR, BER, Dispersion |
| Alarm Conditions | 18 types monitored |
| Protection Schemes | 6 (ASON, SNCP, MS-SPRING, 1+1, 1:1, Mesh) |
| Knowledge Base | 50 articles, 5 categories |
| Platforms | Windows, macOS, Linux |

---

# Pricing

## Interested? Let's Talk.

Lumina is available with flexible licensing tailored to your needs — whether you're an individual engineer, a university department, or a telecom operator.

**Call for Price**

WhatsApp: [+8801717363514](https://wa.me/8801717363514)

**CTA:** Contact on WhatsApp

---

# Who Uses Lumina?

## Telecom Network Engineers
_"Design and validate DWDM links before deployment. Optimize amplifier gains, verify OSNR margins, test fault scenarios — all from your desktop."_

## Network Planners
_"Capacity planning with modulation formats, channel loading analysis, and configuration comparison. Make data-driven decisions about your optical backbone."_

## University Students & Educators
_"Learn optical networking concepts hands-on with 50 built-in reference articles and an interactive simulation environment. See physics in action."_

---

# Platform Support

| Platform | Method |
|----------|--------|
| **Windows 10/11** | Native installer (.exe) or WSL2 |
| **macOS** (Intel & Apple Silicon) | Native installer (.dmg) |
| **Linux** (Ubuntu 20.04+) | AppImage or manual install |

### System Requirements
| Component | Minimum |
|-----------|---------|
| CPU | 2 cores |
| RAM | 4 GB |
| Storage | 10 GB |
| Display | 1280px+ width |
| Browser | Chrome, Firefox, Safari, Edge |

---

# Screenshot Gallery

All screenshots are located in the `screenshots/` directory:

| File | Feature Shown |
|------|---------------|
| `01_main_canvas.jpeg` | Main workspace with component palette and canvas |
| `02_network_wizard.jpeg` | Network Design Wizard configuration dialog |
| `04_network_canvas.jpeg` | 4-node auto-designed network with simulation results |
| `05_shelf_editor.jpeg` | Shelf Editor showing OTM card slots |
| `06_health_dashboard.jpeg` | Health Dashboard with alarms and metrics |
| `07_power_calculator.jpeg` | Standalone Power Budget Calculator with charts |
| `08_signal_analyzer_osnr.jpeg` | Signal Analyzer — OSNR per node |
| `09_osnr_per_channel.jpeg` | Per-channel OSNR across C-band |
| `11_fault_injection.jpeg` | Fault Injection panel with 4 fault types |
| `12_knowledge_base.jpeg` | Knowledge Base with 50 articles across 5 categories |
| `13_power_budget_report.jpeg` | Network canvas with power level analysis |

---

# SEO Keywords

DWDM simulator, optical network design, DWDM network planner, optical signal simulation, OSNR calculator, power budget calculator, fiber optic network tool, wavelength division multiplexing software, EDFA gain calculator, ROADM simulator, optical amplifier design, telecom network simulator, ITU-T G.694.1 tool, OTN trace monitor, SAPI DAPI validator, fiber cut simulation, network fault injection, optical protection switching, ASON simulator, SNCP ring analysis, channel loading calculator, spectral efficiency planner, dispersion compensation tool, transponder muxponder simulator

---

# Footer

**Lumina DWDM Simulator v3.0**

Designed for network engineers who demand accuracy.

Copyright 2026. All rights reserved.
