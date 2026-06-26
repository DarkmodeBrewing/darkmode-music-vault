Music Library Cleanup Agent

A local-first CLI tool for scanning, indexing, deduplicating, tagging, renaming, and organizing large music libraries.

The core principle:

Scanner records facts.
Agent proposes actions.
CLI applies approved actions.

The tool must never destructively modify or delete files without an explicit reviewed apply step.

⸻

1. Goals

Primary goals

* Scan multiple source folders containing MP3 files.
* Extract file, audio, and ID3 metadata into a local database.
* Detect exact and probable duplicates.
* Support a single configured output library folder.
* Rename and move cleaned files into a configurable folder structure.
* Allow an agent or rule engine to propose cleanup actions.
* Support dry-run before applying changes.
* Keep an audit trail of all proposed and applied actions.

Non-goals for v1

* Cloud synchronization.
* GUI application.
* Streaming server.
* Automatic destructive deletion without review.
* Perfect MusicBrainz matching in the first version.

⸻

2. Example workflow

music-vault init
music-vault scan
music-vault find-dupes
music-vault propose
music-vault review
music-vault apply --dry-run
music-vault apply

⸻

3. Configuration

The CLI should use a config file, for example:

database:
  provider: sqlite
  path: ./music-vault.db
scanTargets:
  - /Volumes/MusicDrive/Incoming
  - /Users/lars/Music/Old Library
  - /Users/lars/Downloads/Music
output:
  root: /Volumes/MusicDrive/Clean Library
  structure: "/<albumArtist>/<album>/<trackNumber>._<title>.<ext>"
scanner:
  includeExtensions:
    - mp3
  followSymlinks: false
  calculateChecksum: true
  checksumAlgorithm: sha256
  readAudioProperties: true
  readId3Tags: true
duplicates:
  durationToleranceSeconds: 2
  fuzzyTitleThreshold: 0.92
  fuzzyArtistThreshold: 0.92
apply:
  defaultMode: dry-run
  allowDelete: false
  collisionStrategy: append-counter

⸻

4. Folder structure template

The output path should be configurable.

Example:

/<artist>/<album>/<songNum>._<title>.<ext>

Recommended normalized variables:

<artist>
<albumArtist>
<album>
<title>
<trackNumber>
<discNumber>
<year>
<ext>

Example resolved path:

/Depeche Mode/Violator/01._World In My Eyes.mp3

The tool should sanitize path segments by removing or replacing unsafe characters.

⸻

5. Architecture

CLI
 ├── Config Loader
 ├── Scanner
 │    ├── File Walker
 │    ├── Checksum Reader
 │    ├── Audio Metadata Reader
 │    └── ID3 Reader
 │
 ├── Database
 │    ├── Tracks
 │    ├── Duplicate Candidates
 │    ├── Duplicate Groups
 │    ├── Proposed Actions
 │    └── Applied Actions
 │
 ├── Duplicate Detector
 │    ├── Checksum Match
 │    ├── Filename Match
 │    ├── Metadata Match
 │    └── Duration Similarity
 │
 ├── Agent / Rule Engine
 │    ├── Suggest Best Copy
 │    ├── Suggest Rename
 │    ├── Suggest Move
 │    ├── Suggest Tag Updates
 │    └── Suggest Duplicate Removal
 │
 └── Apply Engine
      ├── Dry Run
      ├── Move / Rename
      ├── ID3 Update
      ├── Trash / Delete
      └── Audit Log

⸻

6. Database model

Track

id
absolutePath
sourceRoot
relativePath
fileName
extension
fileSizeBytes
modifiedAt
createdAt
sha256
durationSeconds
bitrate
sampleRate
channels
codec
title
artist
albumArtist
album
year
trackNumber
discNumber
genre
comment
musicBrainzTrackId
musicBrainzReleaseId
scanStatus
lastScannedAt
isMissing

DuplicateCandidate

id
trackAId
trackBId
reason
confidence
createdAt

Possible reasons:

same_checksum
same_filename_normalized
same_artist_title_duration
same_album_track_number
same_musicbrainz_track_id
similar_metadata

DuplicateGroup

id
confidence
reason
createdAt
status

Statuses:

pending
reviewed
ignored
resolved

DuplicateGroupTrack

groupId
trackId
role
score

Roles:

preferred
duplicate
unknown

ProposedAction

id
actionType
targetTrackId
payloadJson
reason
confidence
status
createdAt
reviewedAt

Action types:

move_file
rename_file
move_and_rename_file
update_id3_tags
mark_duplicate
trash_file
delete_file
ignore_candidate

Statuses:

pending
approved
rejected
applied
failed

AppliedAction

id
proposedActionId
actionType
targetTrackId
 beforePath
afterPath
payloadJson
appliedAt
result
errorMessage

⸻

7. Duplicate detection strategy

Level 1: Exact duplicates

Same checksum.

confidence: 1.0
reason: same_checksum

These are byte-identical files.

Level 2: Probable same audio

Same duration, similar bitrate, matching metadata.

confidence: 0.85 - 0.98
reason: same_artist_title_duration

Level 3: Metadata duplicates

Same normalized artist/title/album/track number.

confidence: 0.65 - 0.9
reason: similar_metadata

Level 4: Suspicious filename matches

Same or very similar normalized filename.

confidence: 0.4 - 0.75
reason: same_filename_normalized

⸻

8. Choosing the preferred copy

When duplicate candidates exist, the rule engine should prefer:

1. Higher bitrate
2. Longer duration if one file appears truncated
3. Better ID3 metadata
4. Existing MusicBrainz IDs
5. Larger file size when bitrate is equal
6. File already located in the clean output folder
7. User-configured preferred source root

The agent may override this with a higher-level decision, but should explain why.

⸻

9. Safety rules

The tool must be conservative.

Required safety behavior

* Never delete files during scan.
* Never move files during scan.
* Never update ID3 tags during scan.
* Never apply proposed actions unless explicitly approved.
* Always support --dry-run.
* Always log before and after paths.
* Prefer moving rejected duplicates to a trash/quarantine folder instead of deleting.

Recommended quarantine folder:

/output/_duplicates_quarantine

⸻

10. CLI commands

init

Creates default config and database.

music-vault init

scan

Scans all configured source folders.

music-vault scan
music-vault scan --target "/some/path"
music-vault scan --force

find-dupes

Creates duplicate candidates and groups.

music-vault find-dupes

propose

Creates proposed cleanup actions.

music-vault propose

review

Lists proposed actions.

music-vault review
music-vault review --dupes
music-vault review --pending

approve

Approves one or more proposed actions.

music-vault approve <actionId>
music-vault approve --group <groupId>
music-vault approve --all-safe

apply

Applies approved actions.

music-vault apply --dry-run
music-vault apply

stats

Shows library statistics.

music-vault stats

⸻

11. Implementation requirements

Recommended stack:

TypeScript
Node.js
SQLite
Drizzle ORM or Prisma
Commander.js
Zod
music-metadata
fast-glob
pino

Optional later tools:

ffprobe
Chromaprint / fpcalc
MusicBrainz API
AcoustID API

⸻

12. Suggested repo structure

music-vault/
 ├── src/
 │   ├── cli/
 │   │   └── index.ts
 │   ├── config/
 │   │   ├── loadConfig.ts
 │   │   └── schema.ts
 │   ├── db/
 │   │   ├── client.ts
 │   │   ├── schema.ts
 │   │   └── migrations/
 │   ├── scanner/
 │   │   ├── scanTargets.ts
 │   │   ├── scanFile.ts
 │   │   ├── checksum.ts
 │   │   └── metadata.ts
 │   ├── duplicates/
 │   │   ├── findDuplicates.ts
 │   │   ├── normalize.ts
 │   │   └── scoring.ts
 │   ├── agent/
 │   │   ├── proposeActions.ts
 │   │   └── rules.ts
 │   ├── apply/
 │   │   ├── applyActions.ts
 │   │   ├── pathTemplate.ts
 │   │   └── safeFileOps.ts
 │   └── shared/
 │       ├── logger.ts
 │       └── types.ts
 │
 ├── music-vault.config.yaml
 ├── package.json
 ├── README.md
 └── TODO.md

⸻

13. MVP milestone

MVP 1: Indexer

* Load config.
* Scan multiple folders.
* Store files in SQLite.
* Read checksum.
* Read ID3 tags.
* Read bitrate/duration.
* Show stats.

MVP 2: Duplicate detection

* Detect same checksum.
* Detect same normalized filename.
* Detect same artist/title/duration.
* Store duplicate candidates.

MVP 3: Proposed actions

* Pick best copy.
* Propose move/rename into output structure.
* Propose duplicate quarantine.
* Show review list.

MVP 4: Safe apply

* Dry-run.
* Move and rename files.
* Handle collisions.
* Write audit log.

MVP 5: Tag cleanup

* Normalize ID3 tags.
* Update missing album artist.
* Update track numbers.
* Optional MusicBrainz lookup.

⸻

14. Agent instructions

An agent working on this repo should follow these rules:

* Scaffold the CLI first.
* Implement deterministic scanner before any cleanup logic.
* Do not implement delete behavior in the first pass.
* All file operations must support dry-run.
* All proposed changes must be stored in the database before they can be applied.
* Use strongly typed config validation.
* Write small, testable modules.
* Prefer simple functions over abstractions.
* Do not call external metadata APIs in MVP 1.
* Add tests for path generation, normalization, duplicate scoring, and collision handling.

⸻

15. First implementation task

Build the first working vertical slice:

config → scan targets → read mp3 metadata → store track rows → print stats

Acceptance criteria:

* music-vault init creates config.
* music-vault scan scans all configured folders.
* Duplicate paths are not inserted twice.
* Metadata extraction failures are recorded without crashing the scan.
* music-vault stats shows:
    * total files
    * total size
    * scanned files
    * failed files
    * possible checksum duplicates

:::