# Gallery Studio for Lumiverse

An independent [Lumiverse](https://github.com/prolix-oc/Lumiverse) Spindle extension for browsing, organizing and managing your existing image library without duplicating image files.

**Version:** 0.1.6 · **License:** MIT

## Features

- Compact, thumbnail-first drawer gallery and expanded management workspace with shared album and search filters.
- Automatic chat and character albums (including native character gallery links), current chat, recent images, favorites and unassigned images.
- Recover chat associations from exact message attachment references; preserve previously indexed chat associations if a chat is deleted and its images survive.
- Persistent custom collections, manual chat and character assignments, and favorites.
- Collapsible navigation sections with per-user preferences, shared across drawer and expanded views.
- Search, sorting, adjustable thumbnail sizes, grid and masonry layouts, lazy loading and pagination.
- Fullscreen viewport viewer with fit-to-screen, actual size, zoom, pan, keyboard navigation and touch swipes.
- Bulk selection, individual downloads and ZIP exports (where supported by the host).
- Explicit single-image and bulk permanent deletion with reference warnings and confirmation.

## Installation

1. Open Lumiverse's Extensions panel and install this repository:
   ```text
   https://github.com/smeikle82/lumiverse-gallery-studio
   ```
2. Enable Gallery Studio and grant its requested permissions.
3. Open Gallery Studio in the drawer; click Load gallery or Refresh if needed.
4. Use the expand control to open the full gallery.

The extension is distributed as ready-to-run JavaScript in `dist/`. No compilation or external runtime dependencies are required. A compatible Lumiverse release with Spindle support is required. Gallery Inspector is not required.

## Gallery views

The drawer is for quick browsing: open the album picker, choose an album, sort, favorite images, or open the viewer. Use the expand icon for the full gallery.

The expanded workspace has a dedicated album sidebar (or an album picker on narrow screens), search, thumbnail sizing, and grid/masonry layout buttons. Apply search with Enter or the search button; clear it in either view. Layout and size are session controls. Select images to reveal bulk actions; open **Chat**, **Character**, or **Collections** for assignment and organization options. Collection rename and deletion are available in the collection header.

## Permissions

| Permission | Purpose |
| --- | --- |
| `images` | Inventory, thumbnail/original retrieval and explicitly confirmed deletion |
| `chats` | Chat names, albums and active chat |
| `chat_mutation` | Read message attachment metadata for historical association recovery |
| `characters` | Character albums and reference warnings |
| `app_manipulation` | Fullscreen viewer overlay |

Authenticated user context is passed to scoped backend operations. Gallery organization and navigation preferences are stored in per-user extension storage. No LLM calls are made.

## Organizing your images

Native chat ownership is preferred for automatic organization. When it is absent, a unique exact attachment match can supply a chat association. Ambiguous matches remain unassigned. Manual overrides affect gallery organization only, not native image metadata.

Archived chats preserve previously indexed associations where images survive deletion of the chat, unless a complete attachment scan finds conflicting live references. Images linked to multiple characters appear in each applicable character album by default. Names of chats deleted before Gallery Studio indexed them may not be recoverable. Unassigned images are not necessarily missing or broken.

Click Library, Chats, Archived chats (when available), Characters or Collections to collapse or expand the section. Counts beside headings are entry counts. Collapsing a section preserves the selected album, selected images, filters and sorting. Images that no longer match the current album or filters are removed from the bulk selection; switching the current chat also clears that selection. A complete inventory removes stale organization entries for externally deleted images.

### Assigning characters

In the expanded gallery, click **Select**, select one or more images, open **Character** in the selection toolbar, choose a character from the character assignment dropdown, and click **Assign character**. The selection will appear in the chosen character album instead of its automatic character albums. Choose **Unassigned character** to remove it from character albums (it remains in its chat, collections, and All images); choose **Restore automatic character** to restore all native associations.

These assignments are persistent, per-user Gallery Studio overrides only. They never change the image ID, file, chat attachment, native ownership, or character card gallery. The viewer's Image information shows both the effective character album and the actual native character references when overridden. Native references still count in permanent deletion warnings. A missing character retains existing overrides in an unknown-character bucket until the user reassigns or restores them.

## Refresh behavior

- Initial load and the manual **Refresh** button perform a complete historical attachment scan.
- Chat switches update the current-chat view from the cached inventory, with an inventory scan if the newly active chat is not known yet.
- Image, chat, and character lifecycle changes trigger coalesced inventory refreshes without reading all historical messages. Existing recovered attachments are preserved until a complete scan; use Refresh to recover newly attached images without native ownership tags or reconcile changed historical references.
- Preparing and confirming permanent deletion always refreshes the complete inventory and reference checks. Progress updates do not rebuild the gallery or its controls.

## Image deletion and safety

**Removing an image from a collection does not delete it. Deleting a collection does not delete its images.** Favorites and manual chat/character assignments likewise only change Gallery Studio metadata.

Permanent deletion is a separate action that removes the underlying Lumiverse asset and cannot be undone. Select images and choose Permanently delete, or use the single-image viewer action. Review the count, target preview (up to 12 images, plus the remaining count), and warnings; known references or incomplete checks require typing the displayed confirmation (DELETE N). Select all results includes matching images beyond the currently loaded thumbnails.

The extension checks known chat/attachment associations, character ownership tags, and native character gallery links, rechecks before deletion, and reconciles the native deletion result against a fresh inventory before cleaning up gallery metadata. Older hosts without the native character gallery read API, or with failed reference scans, receive an incomplete-check warning and require typed confirmation. Not every reference can be discovered (for example, backgrounds, avatars, message text or external uses). Back up important images and test deletion on disposable assets first.

## Viewer and downloads

| Control | Action |
| --- | --- |
| Fullscreen / F / double-click | Toggle viewport fullscreen |
| Escape | Exit fullscreen |
| Left / Right arrows | Previous / next image |
| Horizontal swipe | Navigate while fitted on touch devices |
| Fit / Actual size | Change scaling |
| Zoom / drag | Inspect and pan |

Fullscreen fills the available Lumiverse viewport; it is not OS-level browser fullscreen. A compact information card sits in the upper-left, actions in the upper-right and zoom controls in the lower-right. The controls auto-hide when idle, with mouse movement or tapping revealing them again. Wide images may temporarily sit beneath the corner docks. ZIP exports are limited to 100 images and 512 MiB of original data per job. Unreadable originals are skipped and reported. A thumbnail may exist even if an original is missing.

## Changelog

- **0.1.6:** Replaced viewport-wide fullscreen bars with compact corner docks; image details are collapsed into the information card.
- **0.1.5:** Redesigned compact drawer, album navigation, search and layout toolbar, contextual selection actions, and viewer. No storage or permission changes.
- **0.1.4:** Persistent bulk character album assignment, explicit unassignment and restore-automatic controls, and separate display of native character references for overridden images. No native gallery writes.
- **0.1.3:** Safe selection reconciliation and deletion previews, actual character gallery links, complete-scan-only stale metadata cleanup, corrected ambiguous archived associations, lightweight/coalesced refreshes, and progress-only UI updates.
- **0.1.2:** Collapsible navigation, entry counts, shared per-user preferences, compact Browse albums control.
- **0.1.1:** Confirmed single/bulk permanent deletion, reference checks, metadata cleanup, fullscreen viewer and navigation.
- **0.1.0:** Initial hybrid gallery, automatic albums, favorites, custom collections, archived associations, manual assignment and downloads.

Existing gallery metadata uses the same storage format across these versions. Updating from 0.1.0 requires granting the new app manipulation permission; 0.1.2 through 0.1.6 add no further permissions. Older storage files work without a migration; character overrides are an additive optional field.

## Development and troubleshooting

Run `npm test` for mocked backend and DOM-light frontend regression tests and `npm run check` for JavaScript syntax checks. The standalone browser tests (`python test-browser.py` and `python test-sections.py`) require Playwright and Chromium. These tests simulate the host and do not establish compatibility with every Lumiverse version.

If a gallery does not update, try Refresh. Report reproducible issues with your Lumiverse and extension versions and relevant browser/server logs, after removing private identifiers and paths. Some host-dependent event, download and mobile behavior may vary.

## Credits and license

Gallery Studio is an independent community extension, not an official Lumiverse project. Thanks to the Lumiverse developers for the Spindle extension APIs.

- [Lumiverse source](https://github.com/prolix-oc/Lumiverse)
- [Spindle documentation](https://docs.lumiverse.chat/)

Released under the [MIT License](LICENSE).
