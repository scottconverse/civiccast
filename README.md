# CivicCast

CivicCast is a Windows station system for local government and community media staff that handles scheduling, playout, recording, captions and a resident portal. [A Fork Commons project](https://forkcommons.org/projects/civiccast.html). Staff use one operator console; residents watch through a separate
portal. Optional cloud services may charge their own usage fees, while CivicCast
has no per-minute software fee.

## What CivicCast does

Each item below is a screen in the operator console or the resident portal.
Staff see only the screens their role allows. There are five staff roles:
setup admin, meeting operator, records clerk, publish operator and support admin.

- **Run the channels.** Recurring schedules, **Auto-schedule** rules, a
  **Program Guide** and **EPG Export**. Each channel plays out around the clock
  and falls back to a slate if a source fails.
- **Go live.** The **Live** screen takes a meeting to air. **Remote
  Contribution** brings guests on air from a browser. The **Control Room**
  drives existing OBS, vMix or ATEM switchers.
- **Put graphics on air.** **CG Board** shows community bulletins between
  programmes. **CG Designer** builds on-air graphics. The **Channels** screen
  holds the lower-third banner and the station logo.
- **Cable output.** Each channel can send an H.264 video and AC-3 audio cable
  feed with live closed captions. **Cable Commissioning** walks you through
  the headend setup.
- **Captions.** Live captions run on the station PC. Recorded captions get a
  human review before they attach. Recorded translations are available in
  Spanish, Chinese (Simplified), Tagalog/Filipino, Vietnamese and Arabic, with
  configured models.
- **Agendas and records.** **Agendas** imports from Legistar, PrimeGov,
  CivicClerk, JavaScript-rendered portals (such as CivicPlus and Granicus) and
  the Townlight shared importer. Agenda items become
  chapters on the watch page. AI draft summaries cite the transcript and need
  human approval. Retention settings and legal holds are in **Media
  Lifecycle Settings**.
- **Publish.** The resident portal is the default destination. Archive copies,
  YouTube, podcast episodes with RSS, and subscriber notices are opt-in.
  The portal has live viewing, searchable recordings, a schedule per channel
  and a live captions page for each channel.
- **Station business.** **Underwriting** (spots, flights and airing
  affidavits), **Reports** (schedule against actual airings), **Analytics**
  and an optional **Subscription paywall**.
- **Emergency Alerts.** The station displays CAP/IPAWS alerts on its channels.
  It is not an FCC EAS relay; see the scope note below.
- **Keep the station safe.** **Backup and restore**, **Readiness**, **Alerts**,
  **Network access** and **Staff accounts**. **Import station** brings shows
  and schedules over from Cablecast.
- **Other stations and Federation.** **Other stations** shows the published
  programmes and channels of other CivicCast stations. **Federation**
  (ActivityPub, off by default) lets Mastodon and similar services follow the
  station and see each new published meeting.

## Current published package

[`v1.0.0`](https://github.com/scottconverse/civiccast/releases/tag/v1.0.0)
is the current published native Windows release (published December 3, 2026). It
is the final 1.0.0 release, not a release candidate. It has the same server code
as 1.0.0-rc.11, which ran 24 hours on two stations, plus a fix that reconnects a
frozen Live Monitor video; this release also sets the version stamp, the download
helper and the records.
Its source tag and the signed artifacts are commit `bb6bbd35`; the build run was
47198355468. The signed `setup.exe` (261,705,304 bytes) has SHA-256
`d8ca1cf5f0024abf7b02f3bc3f3aecfcf34e3546a3d5d0026a75cb16986a109f`
and a valid Authenticode signature. The first 1.0.0 build passed a clean install
and an update over rc.11 on two stations on December 3, 2026; the owner then
re-published 1.0.0 with this Live Monitor fix at 22:11 UTC, and this rebuilt
installer was hash-checked and signature-checked, though its install was not
repeated on a station before release. The
[1.0.0 release notes](docs/releases/v1.0.0-release-notes.md) identify the package and its known issues; the
[1.0.0 verification record](docs/releases/v1.0.0-verification.md) lists the checks behind it.
It replaces [`v1.0.0-rc.11`](https://github.com/scottconverse/civiccast/releases/tag/v1.0.0-rc.11)
(December 2, 2026), whose release notes and verification record are kept as history.
Windows 11 is the verified platform. Source changes after publication do not
update an installed station.

The smallest supported machine is still **32 GB of RAM**. A processor with
integrated graphics is enough; no separate graphics card is required. A 16 GB
machine is **below the minimum and is not a supported configuration**.

The same server code as this release, before the Live Monitor fix, ran 24 hours
on two stations with no restart after start-up: a mini PC with 64 GB of RAM and AMD
integrated graphics, and a desktop with an NVIDIA RTX 5060 Ti. Both had been
updated in place from rc.10 to rc.11 and stayed on the air for all 1440 minutes
with slate 0 and no video stalls after start-up. No Intel integrated-graphics
station was tested. The
[1.0.0 release notes](docs/releases/v1.0.0-release-notes.md)
list the full results, the known issues and the open advisories.

## Install and run

Download the signed 1.0.0 station with the Windows helper. It obtains the installer, runtime packs and required station models, verifies them, and installs without separately installed development tools. Use Windows 11 x64, a Windows administrator account, and a machine with at least **32 GB of RAM**. A processor with integrated graphics is enough; no separate graphics card is required. A 16 GB machine is below the supported minimum. Allow about **100 GB free** when preparation and installation share a drive (including roughly **22 GB of model downloads**), plus recording space. Keep the complete kit for offline installation:

```powershell
$installerScript = Join-Path $env:TEMP 'CivicCast-Install-1.0.0.ps1'
Invoke-WebRequest -UseBasicParsing -Uri 'https://github.com/scottconverse/civiccast/releases/download/v1.0.0/download_windows_release_artifacts.ps1' -OutFile $installerScript
powershell.exe -NoProfile -ExecutionPolicy Bypass -File $installerScript -Tag v1.0.0 -Version 1.0.0 -Install -Destination "$env:USERPROFILE\Downloads\CivicCast-1.0.0"
```

Keep the PowerShell window open until it reports **Done**. During silent setup,
the installer writes a timestamped progress heartbeat before and after each
step to `C:\ProgramData\CivicCast\install-progress.log`; its latest line
names the step in progress. If a download is interrupted, rerun the same command with the same destination; verified matching files are reused. If setup fails, keep its exact exit code and progress log and follow the recovery table in the installation guide. Do not uninstall or delete station data to retry.

See [Install CivicCast on Windows](INSTALL-WINDOWS.md) for first setup, existing installations, offline copies and password recovery. Open **CivicCast Operator Console** after setup finishes.

The [source manual](docs/USER-MANUAL.md) describes the current controls. The published 1.0.0 manual ([PDF](https://github.com/scottconverse/civiccast/releases/download/v1.0.0/USER-MANUAL.pdf), [Word](https://github.com/scottconverse/civiccast/releases/download/v1.0.0/USER-MANUAL.docx)) covers that package's operation, installation and architecture. Online manual revisions reach installed copies with a replacement application package. Additional guides: [Admin](docs/admin-guide.md), [Meeting Operator](docs/meeting-operator-guide.md), [Records Clerk](docs/records-clerk-guide.md) and [Tester Start Here](docs/tester/START-HERE.md).

### Developer — run from source, contribute

Source contributors can inspect the [station operations record](docs/ops/station-operations-goal.md),
[Sprint 2](docs/ops/sprint2-unattended.md), and
[Sprint 3](docs/ops/sprint3-output-completion.md) for the implementation scope
and focused evidence behind Beta 16 (historical; see Release history). For
installation, use the current published 1.0.0 release page.

```bash
# One-time: install uv, then sync the workspace.
uv sync --all-extras --group dev

# Print the release version.
uv run civiccast --version

# Probe CPU, RAM, disk, GPU/VRAM, OS, and recommended tier.
uv run civiccast doctor

# Serve the umbrella API on http://localhost:8000.
# Bare uvicorn serves only API routes (GET / returns 404 unless
# CIVICCAST_PUBLIC_PORTAL_DIST is set). Check /health, /llms.txt, /robots.txt,
# and /api/public/openapi.json. Set CIVICCAST_LAN_ONLY_STATION=1 to gate
# /openapi.json behind staff bearer auth (default on installed Windows stations).
uv run uvicorn civiccast.app:app --reload
```

In a standalone `uvicorn` developer run, CivicCast can start in local setup
mode and prepare managed SQLite storage when `DATABASE_URL` is unset. This is
not the native Windows service default; that service uses its installer-
provisioned PostgreSQL database. In-memory stores are for tests and local
experiments only and require explicit acknowledgement.

Technical references:

- [Architecture Overview](ARCHITECTURE.md)
- [3.0 Master Spec](docs/spec/3.0/civiccast-3.0-station-in-a-box-MASTER.md)
- [Roadmap Status Manifest](docs/spec/3.0/ROADMAP.status.yaml) (repo-verified
  — a **Built** status means the code and tests named as evidence exist on
  disk, not that a feature has field proof for live media, hardware,
  headends, providers, or unattended station operation)
- [Reconciliation Log](docs/spec/3.0/RECONCILIATION.md)
- [Technical Operations Reference](docs/technical-ops-reference.md)
- [API Guide And Generated Reference](docs/API-REFERENCE.md)
- [OpenAPI JSON](docs/openapi.json)
- [Legal Notices](LEGAL-NOTICES.md)
- [Patent Risk Notes](docs/legal/patent-watchlist.md)

## Architecture

CivicCast is a self-hostable FastAPI service with React/Vite frontends
(operator console, resident portal, installer shell), a persistent
GStreamer playout engine, and a clean separation between data, service,
API, and UI per module.

```mermaid
flowchart LR
    Operator["Operator console"] --> API["FastAPI umbrella app"]
    Resident["Resident portal"] --> API
    Installer["Installer shell"] --> API
    API --> DB[("Durable storage\nSQLite / Postgres")]
    API --> Engine["GStreamer playout engine\n(persistent pipeline, on-air graphics)"]
    API --> Media["Recording + media lifecycle"]
    API --> AI["Offline captions + transcript-linked\nAI summary (local + Ollama Cloud + OpenRouter)"]
    API --> Contribute["Contributor intake"]
    Engine --> Sinks["Live ingest -> engine -> HLS egress"]
    API --> Portal["Public resident portal"]
```

The [Architecture Overview](ARCHITECTURE.md) goes deeper into module
boundaries and security boundaries.

Whistle is the CPU live-caption primary; Whisper supplies per-channel backup
captions, with supported NVIDIA CUDA applying to Whisper only. The native
installer registers a Windows service and starts and supervises the main
service, PostgreSQL, and media workers from the bundled runtime. This repository carries
the native Windows product line, with no WSL, Docker, or Linux installation
target. See [BRANCHES.md](BRANCHES.md) for project history. Current release
identities are recorded in
[`docs/releases/release-truth.yaml`](docs/releases/release-truth.yaml).

## Agent-Ready access (Level 2, unreleased on `main`)

Post-`v1.0.0` source builds implement **Level 2** of the [ForkCommons Agent-Ready Standard](https://github.com/forkcommons/.github/blob/main/docs/AGENT-READY-STANDARD.md) so AI assistants and automated installation harnesses can inspect public station data cleanly while keeping operator screens locked (these endpoints are not yet in the published `v1.0.0` download):

- **Public discovery:** `GET /robots.txt` (emits `Content-Signal` and allows `/api/public/`, `/llms.txt`, and `/health`; disallows `/openapi.json`, `/operator/`, `/api/staff/`, and `/api/installer/`) and `GET /llms.txt`.
- **Filtered public OpenAPI:** `GET /api/public/openapi.json` exposes only read-only (`GET`, `HEAD`, `OPTIONS`) routes under `/health`, `/api/version`, and `/api/public/*`, stripping `security` requirements, `securitySchemes`, and unused components. Staff-only `/openapi.json` remains protected by staff Bearer authentication on LAN-only stations (F-06).
- **Operator crawler-policy toggles (env):** `CIVICCAST_AGENT_PUBLIC_ALLOW` defaults to `true` (toggles `/robots.txt` between allowing public paths vs. `Disallow: /` and `search`/`ai-input` signals; unrecognized values log a warning and fail closed); `CIVICCAST_AGENT_AI_TRAIN_ALLOW` defaults to `false` (sets `ai-train=yes|no` in `Content-Signal` — a polite crawler directive, not a network firewall).
- **Install manifest:** [`install-manifest.json`](install-manifest.json) declares `agent_readiness_level: 1` for the published `v1.0.0` download and `unreleased_main_level: 2` for the post-`v1.0.0` public discovery endpoints on `main`, mapping harnesses to `download_windows_release_artifacts.ps1` + `SHA256SUMS.txt` and `civiccast doctor --json`.

## The broader 3.0 spec and roadmap

The [3.0 Master Spec](docs/spec/3.0/civiccast-3.0-station-in-a-box-MASTER.md)
describes CivicCast's full intended station-in-a-box scope. This release has
screens for much of it, such as multi-channel playout, underwriting and
reports, and source for native viewer apps. Field proof for those parts is
still limited; the release notes list what was checked. The [Roadmap Status Manifest](docs/spec/3.0/ROADMAP.status.yaml) is a
repo-verified, fail-closed manifest that checks each spec item's claimed
status against evidence that actually exists on disk; treat "Built" there
as "the code and its tests exist," not as a field-proven claim for this
release. The [1.0.0 release notes](docs/releases/v1.0.0-release-notes.md)
describe the current published package boundary, verification and known issues, and the Beta 11
host report is separately scoped historical runtime evidence.

Proprietary-appliance capabilities are **out of scope** for V1 by explicit
decision, documented in
[RECONCILIATION.md](docs/spec/3.0/RECONCILIATION.md): multi-site
federation (planned for V2; the **Federation** screen in this release only
announces published meetings), SCTE-35 dynamic ad-insertion, and FCC EAS **certification**
(mandatory Part 11 relay is the cable operator's headend device — CivicCast
displays CAP/IPAWS and never claims "EAS-compliant").

## Agenda import with the Townlight shared importer

[Townlight Windows 1.8.1.1](https://github.com/townlight/townlight/releases/tag/townlight-windows-v1.8.1.1)
ships the shared reader inside Townlight Runtime. The [full import guide](https://townlight.github.io/manuals/meeting-imports.html)
lists all 31 supported source families, 34 source/format pairs, required saved-response formats,
module handoffs, the CLI/Python/native HTTP contracts, and source-specific limits.
Configure the existing opt-in adapter with a Python executable containing that runtime;
selecting a source alone does not provision a separate server or standalone library.

CivicCast can consume the selected shared connector and retain structured items in its existing AgendaStore. Responses containing only metadata, PDF links or player links do not become a structured agenda automatically. See [source setup](docs/ops/agenda-import-runbook.md#townlight-shared-source).

## Documentation

- [Documentation website](https://scottconverse.github.io/civiccast/)
- [User Manual](docs/USER-MANUAL.md)
- [FAQ](FAQ.md)
- [Operator Language Guide](docs/operator-language-guide.md)
- [3.0 Master Spec](docs/spec/3.0/civiccast-3.0-station-in-a-box-MASTER.md)
- [Roadmap Status Manifest](docs/spec/3.0/ROADMAP.status.yaml)
- [Legal Notices](LEGAL-NOTICES.md)
- [GitHub Issues](https://github.com/scottconverse/civiccast/issues) (GitHub Discussions is not enabled on this repository)

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Contributions are accepted via
pull request under the Developer Certificate of Origin (DCO).
Conventional Commits are required.

## Release history

Older packages and evidence, newest first. They are kept as history; for a new
station, install the current published package above.

What rc.9 to rc.11 changed, in plain words:

- **The cable output no longer crashes** when a stream ends with a future-dated
  closing frame. The cable output stream now guards against it.
- **Automatic H.264 encoding prefers the Media Foundation encoder** over
  `nvh264enc`.
- **The stall watchdog now sees a cable feed that has audio but no video.**
- **An operator can put a station logo on air.** Upload a PNG or JPEG on the
  **Channels** page.
- **The FFmpeg runtime is newer**, and the native vulnerability audit is clean
  on the rc.10 build against the November 29, 2026 scanner database, apart from
  the open OpenSSL advisory described in the
  [rc.10 release notes](docs/releases/v1.0.0-rc.10-release-notes.md).
- **rc.10 itself only refreshed the manual and in-app Help.** The other items
  above are rc.9 program changes, which rc.10 carries unchanged.
- **The new Live Monitor shows all the feeds together.** **Channels → Open live
  monitor** opens a separate view of every configured channel, with independent
  mute, volume from 0 to 10 and captions below each video (rc.11).
- **The rc.11 security scan is clean**, apart from the open advisories listed in
  its release notes.

### rc.11

[`v1.0.0-rc.11`](https://github.com/scottconverse/civiccast/releases/tag/v1.0.0-rc.11)
was the published native Windows pre-release from December 2, 2026 until 1.0.0
replaced it. It added the operator Live Monitor, refreshed the manual and in-app
Help, and cleared the security scan. Its program is the same as 1.0.0. The 5060 Ti
and Beelink later completed a 24-hour three-channel soak on that signed release.
Its [release notes](docs/releases/v1.0.0-rc.11-release-notes.md)
and [verification record](docs/releases/v1.0.0-rc.11-verification.md) are kept as history.

### rc.10

[`v1.0.0-rc.10`](https://github.com/scottconverse/civiccast/releases/tag/v1.0.0-rc.10)
was the published native Windows pre-release from November 29, 2026 until rc.11
replaced it. It carried the same program as rc.9 and shipped the refreshed manual
and in-app Help; the 5060 Ti and Beelink later completed a 24-hour three-channel
soak on that signed release. Its [release notes](docs/releases/v1.0.0-rc.10-release-notes.md)
and [verification record](docs/releases/v1.0.0-rc.10-verification.md) are kept as history.

### rc.9

[`v1.0.0-rc.9`](https://github.com/scottconverse/civiccast/releases/tag/v1.0.0-rc.9)
was the published native Windows pre-release from November 28, 2026 until rc.10
replaced it. Its [release notes](docs/releases/v1.0.0-rc.9-release-notes.md)
and [verification record](docs/releases/v1.0.0-rc.9-verification.md) are kept as history.

### rc.8

[`v1.0.0-rc.8`](https://github.com/scottconverse/civiccast/releases/tag/v1.0.0-rc.8)
was the published native Windows pre-release from November 23, 2026 until rc.9
replaced it. Its source tag and the signed artifacts are commit `d125c16d`; the
build run was 44968448604. Its [release notes](docs/releases/v1.0.0-rc.8-release-notes.md)
and [verification record](docs/releases/v1.0.0-rc.8-verification.md) are kept as history.

### rc.7

[`v1.0.0-rc.7`](https://github.com/scottconverse/civiccast/releases/tag/v1.0.0-rc.7)
was the published native Windows pre-release from November 19, 2026 until rc.8
replaced it. Its source tag and the signed artifacts are commit `93bb148c`; the
build run was 44583617980. Its [release notes](docs/releases/v1.0.0-rc.7-release-notes.md)
and [verification record](docs/releases/v1.0.0-rc.7-verification.md) are kept as history.

### rc.6

[`v1.0.0-rc.6`](https://github.com/scottconverse/civiccast/releases/tag/v1.0.0-rc.6)
was the published native Windows pre-release from November 15, 2026 until rc.7
replaced it. Its source tag and the signed artifacts are commit `d74a8c31`; the
build run was 43576185174 (its run record is no longer on GitHub). Its
[release notes](docs/releases/v1.0.0-rc.6-release-notes.md) and
[verification record](docs/releases/v1.0.0-rc.6-verification.md) are kept as history.

### rc.5

The signed RC5 [release page](https://github.com/scottconverse/civiccast/releases/tag/v1.0.0-rc.5)
provides the installer, runtime packs, station-model bundle, manuals, and
checksums. The [RC5 verification record](docs/releases/v1.0.0-rc.5-verification.md)
identifies the exact package and its scoped verification results. For
installation, begin with [Install CivicCast on Windows](INSTALL-WINDOWS.md);
for RC5 operation, use the manual bundled on that release page. The
[source manual](docs/USER-MANUAL.md) documents current source and may differ from
the RC5 bundled manual; use the bundled manual for that historical installer.

### Beta 20, Beta 19 and Sprint 6

Beta 20 and Beta 19 are older historical packages. Their release pages and
verification records are retained as history; do not install them for a new
station. [Sprint 6](docs/ops/sprint6.md) records the preparation, webhook, Roku
and station-integration work that shipped in Beta 20.

The working manual also corrects older operating instructions and refreshes the
CLI/API/settings references. These documentation corrections do not replace the
Help inside an existing installation.

### Historical evidence (Beta)

The Beta 15 package passed scoped Windows Sandbox installation, first-admin
setup, installed Help, uninstall, simulated activation-failure restoration, and
a short Welcome-programme rollover check. Its [verification
record](docs/releases/v1.0.0-beta.15-verification.md) binds those results to
the named package. A separate Beta 15 R9 field evaluation later sampled slate
during scheduled speech, found a CG playlist advertising missing segments,
observed an unsigned installed native executable while the setup executable
was signed, and found a caption-range mismatch after trimming. Causes and
follow-up workflows remain as stated in the [owner-deferred Beta 17
backlog](docs/ops/beta17-deferred.md); these are Beta 15 observations, not Beta
16 package results.

**Historical Beta 11 host result:** 72 hours across Public, Government, and
Education, with 99.78% live caption-input coverage and 216 healthy scheduled
checkpoints. See the [72-hour
report](docs/ops/beta11-host-caption-performance-72-hour-2026-10-11.md). This
result remains Beta 11 evidence and does not qualify later packages.

## License

- **Code:** [Apache License 2.0](LICENSE-CODE).
- **Documentation:** [Creative Commons Attribution 4.0 International](LICENSE-DOCS).
- **Combined repository license:** see [NOTICE](NOTICE).

## Security

To report a security vulnerability, see [SECURITY.md](SECURITY.md). Please
do not open public issues for security reports.

## Support

See [SUPPORT.md](SUPPORT.md).

## Package evidence and limits

The Publish screen makes the resident portal public by default; archive and
YouTube destinations are separate, opt-in provider workflows. Real external
adapters are environment-gated, and credentials saved in Provider setup do not
enable those adapters. The optional Podcast surface creates an MP3 and RSS
entry from a local recording; subscriber notices use configured mail or
webhook providers with delivery receipts. See the [capability matrix](CAPABILITIES.md) for current-source
behavior and its package boundary.

## Code Of Conduct

This project adheres to the [Contributor Covenant 2.1](CODE_OF_CONDUCT.md).
By participating, you agree to abide by its terms.
