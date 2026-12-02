# CivicCast rc.10 24-hour soak

**Passed on both Windows stations.** Each station ran all three channels for
a full 24-hour measured window. Both had all 1,440 minute records in each
observer, zero CivicCast service restarts, zero failed health checks, and real
video in every sampled channel check.

Both PCs ran clean installs of the signed CivicCast v1.0.0-rc.10 release.
The [signed release record](../../releases/v1.0.0-rc.10-verification.md) gives
source commit e0319254f423f787a70e48a73f8badc01c23952d and setup SHA-256
8654f616ab34713216a3c392d071188dffcad6e96350cee2dce7bc4ff68deda4.
Both checkpoint health responses confirmed the installed version and current
schema. The stations played scheduled material from the 24-file Longmont
Public Media test set across Public Access, Education, and Government.

## Uptime and video

Times are Mountain Standard Time (UTC−07:00). The end minute is excluded.

| Measure | RTX 5060 Ti | Beelink (Radeon 780M) |
| --- | ---: | ---: |
| 24-hour window | Nov 30 19:16 to Dec 1 19:16 | Nov 30 20:32 to Dec 1 20:32 |
| CivicCast service uptime at window end | About 25 h 22 min | About 24 h 16 min |
| Healthy checks | 8,639 / 8,639 (100.000%) | 8,639 / 8,639 (100.000%) |
| CivicCast service restarts | 0 | 0 |
| Public Access real program checks | 1,260 / 1,260 (100.0%) | 1,261 / 1,261 (100.0%) |
| Education real program checks | 1,260 / 1,260 (100.0%) | 1,261 / 1,261 (100.0%) |
| Government real program checks | 1,260 / 1,260 (100.0%) | 1,261 / 1,261 (100.0%) |
| Fallback slate or frozen video detected in window | 0 | 0 |
| Worker exits detected | 0 | 0 |
| Failed handovers detected | 0 | 0 |

The Beelink's Public Access and Education channels briefly showed slate during
startup. Its first two logger minutes included ten degraded health checks. All
three channels had real video by about 20:31 on Nov 30, before its measured
window. The 5060 Ti had all three channels playing when its logger started.

At each checkpoint a live check fetched an HLS playlist, video segment bytes,
and WebVTT text cues for all three feeds. Setup verified Public Access cable
output on loopback on both stations (H.264 video and AC-3 audio). Continuous
cable reception and frame-by-frame browser playback were not measured.

## Captions and errors

| Measure | RTX 5060 Ti | Beelink |
| --- | ---: | ---: |
| Minutes producing caption chunks (Public / Education / Government) | 1,440 / 1,440 / 1,440 | 1,440 / 1,440 / 1,440 |
| Caption inference chunks | 86,280 | 86,270 |
| Refused caption publishes | 13 | 4 |
| Caption engine crashes | 0 | 0 |
| Caption HTTP request failures, service startup through checkpoint | 14 / 122,191 (0.0115%) | 27 / 130,473 (0.0207%) |
| Caption HTTP response success, same requests | 99.9885% | 99.9793% |
| Public Access caption HTTP failures | 9 / 40,667 (0.0221%) | 5 / 43,492 (0.0115%) |
| Education caption HTTP failures | 2 / 40,781 (0.0049%) | 7 / 43,492 (0.0161%) |
| Government caption HTTP failures | 3 / 40,743 (0.0074%) | 15 / 43,489 (0.0345%) |
| Caption HTTP 500 responses, same requests | 14 | 22 |
| Caption HTTP 404 responses, same requests | 0 | 5 |
| All HTTP 5xx in 24-hour window | 14 / 616,719 (0.0023%) | 22 / 462,227 (0.0048%) |
| All HTTP 4xx in 24-hour window | 10 / 616,719 (0.0016%) | 3 / 462,227 (0.0006%) |
| App errors / warnings | 3 / 68 | 3 / 72 |
| Relay diagnostic lines | 94 | 92 |

Caption request percentages come from the station's HTTP access logs from
service startup through capture. Untimestamped access lines prevent exact
24-hour filtering, so this metric includes setup. The first five Beelink
Government caption requests returned 404. The sixth succeeded. Both stations
reported Public Access caption status as unverified while serving caption cues
at the checkpoint. Request success and caption production do not measure word
accuracy, missed speech, caption sync, or when text appeared on screen.

## Resource use

| Measure | RTX 5060 Ti | Beelink |
| --- | ---: | ---: |
| Average / peak sampled CPU | 26.0% / 87.4% | 32.2% / 89.6% |
| Minimum free RAM sampled | 10.9 GB | 26.3 GB |
| C: free space in final minute | 457.3 GB | 355.8 GB |
| Health response p95 where sampled | 524 ms | 1277 ms |
| Peak NVIDIA GPU utilization / temperature | 49% / 35 °C | Not checked |
| Out-of-memory events recorded | 0 | 0 |
| Average sampled FPS (Public / Education / Government) | 29.96 / 29.93 / 29.92 | 29.99 / 29.96 / 29.93 |

Each PC used a separate test UI for the visible monitor. These results cover
the installed rc.10 station and its local endpoints.

## Evidence and limits

Sources were the minute CSV, watch CSV, and event logs under the soak logger
data directory on each station, plus the rotated control-plane access logs.
The playout denominator counts successful watch requests. Minutes when the
watch log had no successful playout probe are excluded from that denominator.
Logger and watch evidence is sampled and cannot establish viewer availability
every second. The installer identity comes from the pre-install kit hash and
signature checks and the published verification record.
