# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-03

### Added

- First version of the JBL Soundbar integration, created from the Gladys JavaScript template.
- JBL soundbar device over the local network (HTTPS and UPnP): volume, mute and power toggle, polled every minute.
- Scene triggers `volume_changed` and `connection_changed`.
- Scene actions: set the volume, select an input, select a sound mode, toggle power.
- Dashboard widget `soundbar_remote` and the "Test the connection" configuration action.
- Documentation and manifest texts in English, French, German and Spanish; new cover image.

### Changed

- `@gladysassistant/integration-sdk` is at its latest version, `0.16.1` (no upgrade was available).

### Removed

- The template demo devices, weather driver, scene trigger, action and widget.

[Unreleased]: https://github.com/gboulvin/gladys-jbl-soundbar/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-jbl-soundbar/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-jbl-soundbar/releases/tag/v1.1.0
