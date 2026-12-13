# Legion Manager — Security Policy

## Scope

Please report security problems against the current source tree (currently
4.3.x). Older releases may have a different product name and update source;
see the compatibility notes in [README.md](README.md).

Legion Manager is not affiliated with Roblox Corporation. A flag name in a
catalog is not proof of client support, and the project makes no guarantee
of account safety, invisibility, or performance improvements.

## Reporting a vulnerability

Do **not** publish exploit details, private logs, or credentials in a public
issue. Use this repository's GitHub private vulnerability reporting feature
**if it is enabled**. If it is not available, open a minimal issue asking the
maintainer for a private reporting channel, without disclosing the vulnerability.

Include privately:

- The application version and Windows version.
- A description of the affected component and expected vs. actual behavior.
- Minimal reproduction information with personal information removed.
- Relevant redacted logs or screenshots.

Do not send passwords, tokens, session cookies, or personal Roblox account
data. No response-time or fix-time guarantee is made.

## Updates and data

Legion builds check the releases of this fork, not the upstream project.
Release artifacts are named `LegionManager_Installer.exe`. A fork without
published releases cannot provide an installer update yet.

The legacy `%USERPROFILE%\.FFlagManager` data directory and internal
compatibility identifiers are retained deliberately. Do not delete that
folder as part of a rename: it contains user settings, presets, and history.
