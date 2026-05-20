# Aura Dynamic Design System & Theme Specification
**Version:** 2.0 (Universal Mobile Design Architecture)  
**Target:** QA Automation, AI Design Agents, and UI Engineers  
**Purpose:** Comprehensive theme blueprint for compatibility verification and cross-component consistency checks.

---

## 1. Core Theme Philosophy & Adaptive Intelligence
The mobile application utilizes a highly contextual, content-aware dynamic design language known as **"Ethereal UI"** or **"Glow Motion"**. The theme adapts to the current state of interaction (Idle, Listening, Thinking, Responding) and contextually shifts color temperatures based on operational intent.

### Visual Architecture Rules
* **Layering (Z-Axis):** Components never look stacked or boxed. They float on top of blurred, deep canvas layers using native backdrop filters.
* **Light Elements:** Emitted glow, not painted shadows. Shadows must use high-blur, low-opacity formulas tinted with the accent color rather than neutral black.
* **Borders:** Semi-transparent, dual-tone stroke lines that separate components without creating visual noise.

---

## 2. Color Palettes & Color Token Specifications

All components must strictly read from the following color token values. Hardcoded hex values inside UI blocks are prohibited.

### 2.1 Dark Mode Tokens (Primary Theme)
| Token Name | Hex Code | Opacity | Semantic Mapping / Usage |
| :--- | :--- | :--- | :--- |
| `--sys-bg-canvas` | `#0E1118` | 100% | Deep space background canvas |
| `--sys-bg-surface` | `#1A1F2C` | 100% | Primary card, bottom sheet, and menu containers |
| `--sys-bg-surface-elevated` | `#252D3F` | 100% | Tooltips, popovers, and active action items |
| `--sys-text-primary` | `#F1F5F9` | 100% | Primary body copy, headers, and prominent text |
| `--sys-text-secondary` | `#94A3B8` | 100% | Captions, metadata, time stamps, and hints |
| `--sys-border-subtle` | `#334155` | 40% | Default subtle separation line |
| `--sys-border-vibrant` | `#6366F1` | 30% | Highlight outlines for focused/active states |

### 2.2 Light Mode Tokens (Adaptive Alternative)
| Token Name | Hex Code | Opacity | Semantic Mapping / Usage |
| :--- | :--- | :--- | :--- |
| `--sys-bg-canvas` | `#F8FAFC` | 100% | Clean, high-contrast canvas |
| `--sys-bg-surface` | `#FFFFFF` | 100% | Primary containers and interactive modules |
| `--sys-text-primary` | `#0F172A` | 100% | High-contrast main textual elements |
| `--sys-text-secondary` | `#475569` | 100% | Secondary contextual content |

### 2.3 System Signature Dynamic Gradient Mesh
The interface features a living, breathing gradient signature that acts as an indicator for real-time background processing activity states.

* **Color Composition:**
    * *Cyan/Teal Accent:* `#22D3EE`
    * *Indigo/Blue Core:* `#4F46E5`
    * *Purple/Violet Flare:* `#A855F7`
    * *Warm Coral Amber (Used for specialized reasoning tasks):* `#F59E0B`
* **Gradient Formula (CSS Style For Reference):**
    ```css
    background: linear-gradient(135deg, #22D3EE 0%, #4F46E5 50%, #A855F7 100%);