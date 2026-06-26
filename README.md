# darkmode-music-vault

Music Library Cleanup Agent

A local-first CLI tool for scanning, indexing, deduplicating, tagging, renaming, and organizing large music libraries

## Current vertical slice

The implemented CLI supports the first local-first workflow steps:

```sh
music-vault init
music-vault scan
music-vault find-dupes
music-vault stats
```

`find-dupes` reads already-scanned database facts and records exact checksum and normalized filename duplicate candidates. It does not move, rename, tag, or delete files.
