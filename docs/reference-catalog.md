# Legion Manager — additional reference catalog

Open **Catalog** in the main menu, or press **Ctrl+K** (Cmd+K on macOS).
Search is case-insensitive; Boolean/Integer and “Not in baseline” filters can
be combined. Results are paginated, 40 names at a time. Copy buttons copy
only the name, not a configuration value.

## Imported data

The supplied `доп.txt` contained 856 nonblank lines: 589 unique identifiers
and 267 duplicate occurrences. All unique identifiers were retained, sorted,
in `src/gui/ui/catalog-data.js`. The import metadata records the original
file's SHA-256, filename and import date. Types are inferred from the
identifier prefix, **not verified against the client**.

After removing type prefixes for comparison, 239 identifiers match names
in the bundled baseline for `version-a6be0dc9d0dd480e`; 350 do not. Membership
is a snapshot of that baseline, not a live compatibility check. A later
baseline update does not silently change this import's historical metadata.

**This is a read-only reference library.** It does not add names to the
operational sidebar, change the user's settings/presets, assign values,
provide addresses, or call the native flag-application API. Being listed
here does not establish that a flag exists, is supported, or has any effect
in a particular Roblox build. No compatibility or performance claims are made.

## Packaging and maintenance

The data script, `catalog.js`, and `catalog.css` are local UI resources;
they work without a CDN, network fetch, or native bridge. Existing
PyInstaller packaging already includes the entire `src/gui/ui` directory.
Neither the offset mirror workflow nor baseline-refresh script rewrites
these files.

The data script assigns a JSON-compatible object to
`window.FFM_REFERENCE_CATALOG`. Each entry has only `name`, inferred `type`,
and `in_baseline`. Do not add guessed values or addresses. Keep the
reference library independent of operational flag lists. When extending
it, validate identifiers, remove duplicates, and record provenance. If
recomputing membership against a different baseline, update the recorded
baseline version and the corresponding snapshot tests together.

## Checks

Data and packaging checks (Python standard library only):

```sh
python -m unittest tests.test_reference_catalog -v
```

DOM interaction checks (Node.js 22.22.2+ on the Node 22 line, jsdom installed locally as disposable
build tooling, not an application dependency):

```sh
npm install --prefix .cache/catalog-check --no-save --package-lock=false jsdom@31.3.0
NODE_PATH="$PWD/.cache/catalog-check/node_modules" node --test tests/catalog_ui.test.cjs tests/legion_themes.test.cjs
```

The DOM checks cover search, combined filters, pagination, empty results,
copy fallback, keyboard shortcut, missing data, and switching between the
catalog and the existing application panels. They do not start the native
Windows WebView or prove native rendering/clipboard compatibility.

## Legion appearance checks

The theme DOM suite checks selection/persistence, switching back to classic
skins, validation of unknown IDs, the default first-paint fallback, and script
syntax. `python -m unittest tests.test_legion_branding -v` checks branding,
packaging names, preserved compatibility IDs, version-label updates, and
primary text/background color contrast in the new palettes. It does not
constitute a full accessibility audit or a native Windows rendering test.

Old `ffm_layout`/`ffm_light` keys, font-family aliases, data directory, installer
AppId, mutex, and temporary update-log names remain intentional compatibility
identifiers. They are not the displayed product name. The original license
and attribution remain intact. The old icon file is retained as a legacy
asset; active packaging uses `legion_logo.ico`, reproducible with
`python scripts/generate_legion_icon.py`.

## Portable CI and regression fixes

`Legion UI checks` runs selected portable Python tests and the two jsdom suites
on push/PR without native Windows DLLs or the private entry point. Additional
regressions cover invalid saved theme IDs, malformed/denied local storage,
bounded layout dimensions, and read-only theme restoration. Loading a theme
must not write the user's light preference back to the native settings store.

`tests/test_readme.py` checks local documentation assets and anchors, preview
labelling, badge version updates and release checkout invariants. These checks
are not a claim that every Windows-dependent test passes.
