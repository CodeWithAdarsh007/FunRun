
# 🌍 Territory Conquest

### Run. Conquer. Defend. Dominate.

A real-world GPS-powered multiplayer fitness strategy game that transforms physical activity into competitive territory conquest.

Built for the **Embarko Student Challenge 2026**.

![Status](https://img.shields.io/badge/Status-In_Development-orange)
![Platform](https://img.shields.io/badge/Platform-Android_%7C_iOS-blue)
![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6)
![Expo](https://img.shields.io/badge/Framework-Expo-000020)
![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL-4169E1)

## 🎯 Overview

Territory Conquest is a location-based multiplayer fitness game where players use real-world running and walking activities to claim, attack and defend geographical territories.

Unlike conventional fitness applications that focus primarily on distance, calories and pace, Territory Conquest introduces strategy, geographical ownership, progression and competitive gameplay to make physical activity more engaging.

The platform is designed for India-wide scalability, beginning with selected pilot cities.

## 🚩 Problem Statement

Traditional fitness applications often struggle to maintain long-term engagement.

- Running can become repetitive.
- Fitness goals may lack meaningful rewards.
- Conventional leaderboards primarily reward distance or speed.
- Users may lose motivation without engaging challenges.

Territory Conquest aims to address these challenges by turning real-world movement into an interactive strategy game.

## 💡 Our Solution

Transform real geographical areas into playable territories that users can conquer through verified physical activity.

Players can explore their city, claim neutral territories, challenge rival players, defend their existing territories and compete through regional leaderboards.

Every competitive activity is subject to server-side validation.

## 🎮 Core Gameplay

1. Explore nearby territories on an interactive map.
2. Select a playable geographical territory.
3. Complete a GPS-tracked running or walking activity.
4. Submit the activity for server-side validation.
5. Claim or challenge the selected territory.
6. Earn progression and improve leaderboard rankings.
7. Defend existing territories against rival players.

## ⚔️ Gameplay Rules

| Action | Default Requirement |
|--------|---------------------|
| Claim neutral territory | 5 km eligible activity |
| Attack rival territory | 10 km eligible activity |
| Defend owned territory | 5 km eligible activity |
| Defense window | 24 hours |
| New-owner protection | 12–24 hours |

All gameplay thresholds are configurable and subject to pilot testing.

Territory eligibility depends on both verified distance and configured geographical route coverage.

## ✨ Planned Features

### Territory System

- Interactive real-world map
- Irregular geographical territory polygons
- Territory ownership visualization
- Neutral territory claiming
- Territory attack and defense
- Protection shields and cooldowns
- Territory history

### GPS Activity Tracking

- Real-time GPS recording
- Distance, duration and pace tracking
- Start, pause, resume and finish
- Route visualization
- Offline activity buffering
- Server-side activity validation

### Competitive Gameplay

- Local and city leaderboards
- State and national ranking framework
- Player profiles and progression
- XP and achievements
- Battle notifications

### Fair Play and Safety

- GPS spoofing risk detection
- Abnormal movement detection
- Duplicate activity prevention
- Server-authoritative gameplay
- Location privacy controls
- Unsafe territory reporting
- No public live player tracking

## 🏗️ Technical Architecture

Mobile Application
        |
        v
REST API and Authentication
        |
        v
Activity Validation and Game Engine
        |
        v
PostgreSQL + PostGIS
        |
        v
Territory Updates, Battles and Rankings

## 🛠️ Technology Stack

| Layer | Technology |
|-------|------------|
| Mobile | React Native + Expo |
| Language | TypeScript |
| Navigation | Expo Router |
| Maps | Mapbox Maps SDK |
| GPS | Expo Location |
| Backend | Node.js + Express |
| Database | PostgreSQL + PostGIS |
| Authentication | Supabase Auth |
| Realtime | Supabase Realtime |
| Background Jobs | BullMQ + Redis |
| Version Control | Git + GitHub |

## 📱 Application Screens

- Onboarding and Authentication
- World Map
- Territory Details
- Run Setup
- Active Run
- Activity Summary
- Battles
- Leaderboard
- Player Profile
- Settings and Privacy

## 📁 Planned Repository Structure

    territory-conquest/
    ├── apps/
    │   └── mobile/
    ├── services/
    │   ├── api/
    │   └── worker/
    ├── packages/
    │   └── shared/
    ├── database/
    │   └── migrations/
    ├── infrastructure/
    ├── docs/
    ├── AGENTS.md
    ├── .env.example
    └── README.md

## 🚀 Development Roadmap

- [x] Product planning and requirements
- [x] Technical architecture
- [x] Application flow documentation
- [x] UI/UX design specifications
- [ ] Project foundation
- [ ] Authentication and profiles
- [ ] Interactive map
- [ ] GPS activity tracking
- [ ] Territory claim engine
- [ ] Attack and defense system
- [ ] Leaderboards and progression
- [ ] Device testing
- [ ] MVP release

## ⚙️ Getting Started

This project is currently under active development.

Installation instructions, environment variables and launch commands will be documented as the project foundation is implemented.

## 🔒 Privacy and Security

Location data is sensitive and will be handled with appropriate privacy and security controls.

- Exact player locations are not publicly displayed.
- Gameplay decisions are validated by the backend.
- Sensitive credentials are never committed to the repository.
- Users retain control over their location-sharing preferences.
- Territories must be reviewed for safe and legitimate gameplay.

## 🔮 Future Scope

- Clans and running communities
- Seasonal competitions
- City-versus-city events
- Exploration missions
- Advanced achievements
- Additional Indian language support
- India-wide territory expansion

## 🏆 Embarko Student Challenge 2026

Territory Conquest explores the intersection of fitness, gamification, geospatial technology and multiplayer strategy.

Our mission is to make physical activity more engaging by transforming everyday movement into meaningful real-world gameplay.

---

**Every step is progress. Every run is a conquest.**

