# CivicCast


## Published Townlight shared importer

[Townlight Windows 1.8.1.1](https://github.com/townlight/townlight/releases/tag/townlight-windows-v1.8.1.1)
ships the shared reader inside Townlight Runtime. The [full import guide](https://townlight.github.io/manuals/meeting-imports.html)
lists all 31 supported source families, 34 source/format pairs, required saved-response formats,
module handoffs, the CLI/Python/native HTTP contracts, and source-specific limits.
Configure the existing opt-in adapter with a Python executable containing that runtime;
selecting a source alone does not provision a separate server or standalone library.

CivicCast can consume the selected shared connector and retain structured items in its existing AgendaStore. Responses containing only metadata, PDF links or player links do not become a structured agenda automatically. See [source setup](docs/ops/agenda-import-runbook.md#townlight-shared-source).


CivicCast brings station scheduling, channel playout, meeting recording, caption
review, sourced summaries, and resident publication into one native Windows
system. Staff use one operator console; residents watch through a separate
portal. Optional cloud services may charge their own usage fees, while CivicCast
has no per-minute software fee.

## Current published package

[`v1.0.0-rc.9`](https://github.com/scottconverse/civiccast/releases/tag/v1.0.0-rc.9)
is the current published native Windows release candidate (published November 28, 2026).
Its source tag and the signed artifacts are commit `559f28a4`; the build run was
46172249755. The signed `setup.exe` has SHA-256
`fd5b9e118b414ed009ed22391c59bbf15ca2f8bddb72af3b70d4a9d889dd168a`
and a valid Authenticode signature. The
[rc.9 release notes](docs/releases/v1.0.0-rc.9-release-notes.md) identify the package and its known issues; the
[rc.9 verification record](docs/releases/v1.0.0-rc.9-verification.md) lists the checks behind it.
It replaces [`v1.0.0-rc.8`](https://github.com/scottconverse/civiccast/releases/tag/v1.0.0-rc.8)
(November 23, 2026), whose release notes and verification record are kept as history.

What changed since rc.8, in plain words:

- **The cable output no longer crashes** when a stream ends with a future-dated
  closing frame. The cable output stream now guards against it.
- **Automatic H.264 encoding prefers the Media Foundation encoder** over
  `nvh264enc`.
- **The stall watchdog now sees a cable feed that has audio but no video.**
- **An operator can put a station logo on air.** Upload a PNG or JPEG on the
  **Channels** page.
- **The FFmpeg runtime is newer**, and the native vulnerability audit is clean
  against the November 28, 2026 scanner database.

The smallest supported machine is still **32 GB of RAM**. A processor with
integrated graphics is enough; no separate graphics card is required. A 16 GB
machine is **below the minimum and is not a supported configuration**.

This is a **release candidate, not a 48-hour soak**. Four development stations
(two NVIDIA, two AMD integrated graphics) were upgraded to this exact build and
checked for cable output, captions and real video on all three channels. That was
a short check. No Intel integrated-graphics station was tested. The
[rc.9 release notes](docs/releases/v1.0.0-rc.9-release-notes.md)
list the full results and the open OpenSSL advisory.

## Previous published package (RC8)

[`v1.0.0-rc.8`](https://github.com/scottconverse/civiccast/releases/tag/v1.0.0-rc.8)
was the published native Windows pre-release from November 23, 2026 until rc.9
replaced it. Its source tag and the signed artifacts are commit `d125c16d`; the
build run was 44968448604. Its [release notes](docs/releases/v1.0.0-rc.8-release-notes.md)
and [verification record](docs/releases/v1.0.0-rc.8-verification.md) are kept as history.
Windows 11 is the verified platform. Source changes after publication do not
update an installed station.

## Previous published package (RC7)

[`v1.0.0-rc.7`](https://github.com/scottconverse/civiccast/releases/tag/v1.0.0-rc.7)
was the published native Windows pre-release from November 19, 2026 until rc.8
replaced it. Its source tag and the signed artifacts are commit `93bb148c`; the
build run was 44583617980. Its [release notes](docs/releases/v1.0.0-rc.7-release-notes.md)
and [verification record](docs/releases/v1.0.0-rc.7-verification.md) are kept as history.
Windows 11 is the verified platform. Source changes after publication do not
update an installed station.

## Previous published package (RC6)

[`v1.0.0-rc.6`](https://github.com/scottconverse/civiccast/releases/tag/v1.0.0-rc.6)
was the published native Windows pre-release from November 15, 2026 until rc.7
replaced it. Its source tag and the signed artifacts are commit `d74a8c31`; the
build run was 43576185174 (its run record is no longer on GitHub). Its
[release notes](docs/releases/v1.0.0-rc.6-release-notes.md) and
[verification record](docs/releases/v1.0.0-rc.6-verification.md) are kept as history.
Windows 11 is the verified platform. Source changes after publication do not
update an installed station.

## Previous published package (RC5)

The signed RC5 [release page](https://github.com/scottconverse/civiccast/releases/tag/v1.0.0-rc.5)
provides the installer, runtime packs, station-model bundle, manuals, and
checksums. The [RC5 verification record](docs/releases/v1.0.0-rc.5-verification.md)
identifies the exact package and its scoped verification results. For
installation, begin with [Install CivicCast on Windows](INSTALL-WINDOWS.md);
for RC5 operation, use the manual bundled on that release page. The
[source manual](docs/USER-MANUAL.md) documents current source and may differ from
the RC5 bundled manual; use the bundled manual for that historical installer.

Beta 20 and Beta 19 are older historical packages. Their release pages and
verification records are retained as history; do not install them for a new
station. [Sprint 6](docs/ops/sprint6.md) records the preparation, webhook, Roku
and station-integration work that shipped in Beta 20.

The working manual also corrects older operating instructions and refreshes the
CLI/API/settings references. These documentation corrections do not replace the
Help inside an existing installation.

Whistle is the CPU live-caption primary; Whisper supplies per-channel backup
captions, with supported NVIDIA CUDA applying to Whisper only. The native
installer registers a Windows service and supervises the control plane,
PostgreSQL, and media workers from the bundled runtime. This repository carries
the native Windows product line, with no WSL, Docker, or Linux installation
target. See [BRANCHES.md](BRANCHES.md) for project history. Current release
identities are recorded in
[`docs/releases/release-truth.yaml`](docs/releases/release-truth.yaml).

## Install and run

Download the signed RC9 station with the Windows helper. It obtains the installer, runtime packs and required station models, verifies them, and installs without separately installed development tools. Use Windows 11 x64, a Windows administrator account, and a machine with at least **32 GB of RAM**. A processor with integrated graphics is enough; no separate graphics card is required. A 16 GB machine is below the supported minimum. Allow about **100 GB free** when preparation and installation share a drive (including roughly **22 GB of model downloads**), plus recording space. Keep the complete kit for offline installation:

```powershell
$installerScript = Join-Path $env:TEMP 'CivicCast-Install-RC9.ps1'
Invoke-WebRequest -UseBasicParsing -Uri 'https://github.com/scottconverse/civiccast/releases/download/v1.0.0-rc.9/download_windows_release_artifacts.ps1' -OutFile $installerScript
powershell.exe -NoProfile -ExecutionPolicy Bypass -File $installerScript -Tag v1.0.0-rc.9 -Version 1.0.0-rc.9 -Install -Destination "$env:USERPROFILE\Downloads\CivicCast-RC9"
```

Keep the PowerShell window open until it reports **Done**. During silent setup,
the installer writes a timestamped progress heartbeat before and after each
step to `C:\ProgramData\CivicCast\install-progress.log`; its latest line
names the step in progress. If a download is interrupted, rerun the same command with the same destination; verified matching files are reused. If setup fails, keep its exact exit code and progress log and follow the recovery table in the installation guide. Do not uninstall or delete station data to retry.

See [Install CivicCast on Windows](INSTALL-WINDOWS.md) for first setup, existing installations, offline copies and password recovery. Open **CivicCast Operator Console** after setup finishes.

The [source manual](docs/USER-MANUAL.md) describes the current controls. The published RC9 manual ([PDF](https://github.com/scottconverse/civiccast/releases/download/v1.0.0-rc.9/USER-MANUAL.pdf), [Word](https://github.com/scottconverse/civiccast/releases/download/v1.0.0-rc.9/USER-MANUAL.docx)) covers that package's operation, installation and architecture. The RC9 manual was built before publish, so it still says the published release is rc.8. Online manual revisions reach installed copies with a replacement application package. Additional guides: [Admin](docs/admin-guide.md), [Meeting Operator](docs/meeting-operator-guide.md), [Records Clerk](docs/records-clerk-guide.md) and [Tester Start Here](docs/tester/START-HERE.md).

### Developer — run from source, contribute

Source contributors can inspect the [station operations record](docs/ops/station-operations-goal.md),
[Sprint 2](docs/ops/sprint2-unattended.md), and
[Sprint 3](docs/ops/sprint3-output-completion.md) for the implementation scope
and focused evidence behind Beta 16. Use the current published RC9
release page for installation.

```bash
# One-time: install uv, then sync the workspace.
uv sync --all-extras --group dev

# Print the release version.
uv run civiccast --version

# Probe CPU, RAM, disk, GPU/VRAM, OS, and recommended tier.
uv run civiccast doctor

# Serve the umbrella API on http://localhost:8000.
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

## The broader 3.0 spec and roadmap

The [3.0 Master Spec](docs/spec/3.0/civiccast-3.0-station-in-a-box-MASTER.md)
describes CivicCast's full intended station-in-a-box scope — well beyond
what this release has proven in the field — including 24/7 multi-channel
playout, underwriting/spot trafficking, franchise reporting, and native OTT
apps. The [Roadmap Status Manifest](docs/spec/3.0/ROADMAP.status.yaml) is a
repo-verified, fail-closed manifest that checks each spec item's claimed
status against evidence that actually exists on disk; treat "Built" there
as "the code and its tests exist," not as a field-proven claim for this
release. The [rc.9 release notes](docs/releases/v1.0.0-rc.9-release-notes.md)
describe the current published package boundary, verification and known issues, and the Beta 11
host report is separately scoped historical runtime evidence.

Proprietary-appliance capabilities are **out of scope** for V1 by explicit
decision, documented in
[RECONCILIATION.md](docs/spec/3.0/RECONCILIATION.md): multi-site
federation, SCTE-35 dynamic ad-insertion, and FCC EAS **certification**
(mandatory Part 11 relay is the cable operator's headend device — CivicCast
displays CAP/IPAWS and never claims "EAS-compliant").

## Documentation

- [Documentation Index](docs/index.html)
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

## License

- **Code:** [Apache License 2.0](LICENSE-CODE).
- **Documentation:** [Creative Commons Attribution 4.0 International](LICENSE-DOCS).
- **Combined repository license:** see [LICENSE](LICENSE).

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

## Code Of Conduct

This project adheres to the [Contributor Covenant 2.1](CODE_OF_CONDUCT.md).
By participating, you agree to abide by its terms.
