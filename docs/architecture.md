# Architecture

```text
Supported creator profile page
        ↓
Chrome content script parses public page fields
        ↓
Popup form shows parsed fields and editable research suggestions
        ↓
Background service worker normalizes payload
        ↓
Google Apps Script Web App receives POST request
        ↓
Google Sheet tab: sourcing_queue
```

## Extension Components

- `content.js`: platform-specific public page parsing and recent content extraction.
- `popup.html / popup.js`: review form, category presets, project fit suggestions, and submit action.
- `background.js`: payload normalization and POST request to Apps Script.
- `options.html / options.js`: Web App URL, project context, category presets, and connection test.

## Google Apps Script

The Apps Script writer:

- Validates required fields
- Initializes missing sheet headers
- Adds dynamic columns for custom question outputs
- Deduplicates by `platform + profile_url`
- Returns JSON for both `GET` health checks and `POST` submissions
