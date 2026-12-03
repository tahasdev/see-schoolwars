# SchoolWars

[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat-square&logo=typescript&logoColor=white)](#)
[![PixiJS](https://img.shields.io/badge/PixiJS-v8-E91E63?style=flat-square)](#)

[![Isometric RTS](https://img.shields.io/badge/Genre-Isometric%20RTS-173B5E?style=flat-square)](#)
[![Mobile](https://img.shields.io/badge/Platform-Mobile-7C3AED?style=flat-square)](#)
[![Web](https://img.shields.io/badge/Platform-Web-F97316?style=flat-square)](#)
[![PWA](https://img.shields.io/badge/PWA-Ready-5A0FC8?style=flat-square&logo=pwa&logoColor=white)](#)
[![Vite](https://img.shields.io/badge/Vite-6.2-646CFF?style=flat-square&logo=vite&logoColor=white)](#)

![SchoolWars Preview](public/screenshot-wide.png)

## About

**SchoolWars** is an isometric real-time strategy (RTS) web game built with **PixiJS v8** and **TypeScript**, reimagining classic tactical faction battles for modern desktop and mobile browsers as an installable PWA.

## Overview

Selected core modules and interfaces from SchoolWars, provided as a reference rather than a runnable build.

## Architecture Highlights

| Module               | Pattern                                                   | Reference                                                                                                               |
| :------------------- | :-------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------- |
| **Game Loop**        | Fixed-timestep accumulator with spiral-of-death cap       | [`src/game/GameEngine.ts`](src/game/GameEngine.ts)                                                                      |
| **Unit Pool**        | Fixed-size object pool (`PMAX = 48`) with slot recycling  | [`src/game/UnitManager.ts`](src/game/UnitManager.ts)                                                                    |
| **Map Contracts**    | Open/Closed map interface & registry lookup               | [`src/game/maps/IMapDefinition.ts`](src/game/maps/IMapDefinition.ts) · [`MapRegistry.ts`](src/game/maps/MapRegistry.ts) |
| **Procedural Audio** | Web Audio synthesizer (pitch envelope + bandpassed noise) | [`src/audio/AudioSynthesizer.ts`](src/audio/AudioSynthesizer.ts)                                                        |
| **Canvas UI**        | Zero-DOM PixiJS modal with fit scaling & animation        | [`src/ui/components/BaseModal.ts`](src/ui/components/BaseModal.ts)                                                      |
| **Asset Pipeline**   | Parallel `import.meta.glob` loader with progress callback | [`src/core/AssetLoader.ts`](src/core/AssetLoader.ts)                                                                    |

---
