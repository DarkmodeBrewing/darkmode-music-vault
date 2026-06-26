AGENTS.md

Music Vault Development Guidelines

This document defines how coding agents should work within this repository.

These guidelines are intentionally opinionated. The goal is maintainability, correctness, safety, and small incremental progress.

⸻

Project Philosophy

Music Vault is a local-first CLI application for cleaning and organizing large music libraries.

The application consists of two distinct responsibilities:

1. Collect facts.
2. Propose actions.

Only the user decides when actions are applied.

Never blur these responsibilities.

⸻

Core Principles

Scanner records facts

The scanner should never attempt to “fix” anything.

Its only job is to discover information and persist it.

Examples:

* Scan files
* Read metadata
* Calculate checksums
* Read audio properties
* Populate the database

Nothing else.

⸻

Agent proposes actions

The rule engine or AI agent analyzes database records and proposes improvements.

Examples:

* Rename file
* Move file
* Update ID3 tags
* Mark duplicate
* Select preferred copy

The agent never directly edits the filesystem.

⸻

Apply engine performs work

Only the Apply Engine performs filesystem operations.

Every operation must be:

* deterministic
* logged
* reversible where possible
* dry-run capable

⸻

Development Philosophy

Keep It Simple

Prefer simple code.

Avoid unnecessary abstractions.

Avoid premature optimization.

Prefer explicit code over clever code.

If a function is easy to understand, leave it that way.

⸻

YAGNI

Do not build features because they “might be useful later.”

Implement only what is required for the current milestone.

⸻

Small Vertical Slices

Always complete one feature end-to-end before starting another.

Good:

Scan file
↓
Read metadata
↓
Store metadata
↓
Display statistics

Bad:

Build 20 incomplete systems simultaneously.

⸻

Database First

The database is the source of truth.

The filesystem is merely an input and output.

Every decision should be based on database records.

⸻

Safety First

Music collections may represent decades of work.

Assume every file is valuable.

Therefore:

* Never delete automatically.
* Never overwrite automatically.
* Never rename during scanning.
* Never move during scanning.
* Never modify tags during scanning.

Every destructive action requires explicit approval.

⸻

Dry Run First

Every filesystem operation must support dry-run.

Example:

music-vault apply --dry-run

must execute exactly the same logic as

music-vault apply

except without modifying the filesystem.

⸻

Incremental Development

Preferred implementation order:

1. Config
2. Database
3. Scanner
4. Statistics
5. Duplicate detection
6. Rule engine
7. Review workflow
8. Apply engine
9. Metadata enrichment

Do not skip ahead.

⸻

Error Handling

Do not crash because one file is corrupt.

Continue scanning.

Record failures.

Every failure should include:

* file
* error
* timestamp

⸻

Logging

Log meaningful events.

Avoid noisy logs.

Examples:

Scanning...
Found 142 files
Parsed metadata
Stored 142 records
Finished in 2.1 seconds

⸻

Code Style

Prefer:

* descriptive variable names
* small functions
* early returns
* immutable data where practical

Avoid:

* deeply nested logic
* massive classes
* hidden side effects

⸻

Architecture

Prefer composition over inheritance.

Prefer modules over frameworks.

Each module should have one responsibility.

⸻

Dependencies

Every dependency must justify its existence.

Ask:

* Does Node already provide this?
* Is there a lightweight library?
* Is this dependency actively maintained?
* Does it solve a real problem?

Avoid large frameworks.

⸻

Database

SQLite is the default database.

Design the data layer so another provider could be added later, but do not implement additional providers until there is a real need.

⸻

Testing

Test:

* path generation
* filename normalization
* duplicate scoring
* collision handling
* configuration validation

Scanner integration tests are encouraged.

⸻

Performance

Correctness comes first.

Optimize only after measurement.

Likely bottlenecks:

* checksum calculation
* recursive directory walking
* metadata parsing

These may be parallelized later.

⸻

CLI

Commands should be predictable.

Examples:

music-vault scan
music-vault stats
music-vault review
music-vault apply

Avoid surprising side effects.

⸻

Configuration

Configuration belongs in YAML.

Configuration should be validated with Zod before use.

Fail fast if configuration is invalid.

⸻

Naming

Prefer descriptive names.

Good:

calculateChecksum()
scanDirectory()
normalizeArtist()
findDuplicateCandidates()

Avoid vague names like:

process()
handle()
execute()
doStuff()

⸻

Git

Small commits.

Single-purpose commits.

Commit messages should describe intent rather than implementation.

Example:

Add checksum scanning
Store ID3 metadata
Detect duplicate filenames

⸻

AI Agent Expectations

When implementing new features:

1. Read the architecture document first.
2. Follow the current milestone.
3. Do not refactor unrelated code.
4. Keep changes focused.
5. Leave the repository in a working state.
6. Prefer adding tests alongside new functionality.
7. Explain major design decisions in pull requests or commit messages.

⸻

Definition of Done

A task is complete when:

* the feature works
* tests pass
* lint passes
* formatting passes
* documentation is updated
* no unrelated code has changed

⸻

Final Rule

When in doubt:

Build the simplest thing that works.

Correctness beats cleverness.

Safety beats convenience.

Readable code beats smart code.

Small, incremental progress beats large rewrites.