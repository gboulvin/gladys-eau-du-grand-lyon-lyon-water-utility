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

## [1.1.0] - 2026-12-16

### Added

- Water meter device (daily consumption in liters, meter index in m³) read from the Eau du Grand Lyon customer portal. The portal endpoints are assumptions, to be checked against the real portal.
- Scene triggers `consumption_updated` and `high_consumption` (configurable daily threshold), scene action `refresh_consumption`, dashboard widget `water_status`.
- Descriptions and texts in English, French, German and Spanish; documentation in the four languages; new cover.

### Changed

- Cloud only, France only (`countries: ["FR"]`, Gladys 5.3.0 or later). SDK `@gladysassistant/integration-sdk` already at its latest version (0.16.1).

### Removed

- Demo devices and the Open-Meteo example of the template.

[Unreleased]: https://github.com/gboulvin/gladys-eau-du-grand-lyon-lyon-water-utility/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-eau-du-grand-lyon-lyon-water-utility/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-eau-du-grand-lyon-lyon-water-utility/releases/tag/v1.1.0
