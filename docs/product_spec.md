# Product Specification

## 1. Product Overview

Creator Research Assistant is a lightweight Chrome Extension that helps users capture public creator profile information, structure research notes, and save review-ready records into Google Sheets.

The product is designed for manual creator research workflows. A user opens a creator profile page, clicks the extension, reviews or edits the captured information, and saves the result into a structured Google Sheet queue.

The goal is not to replace human judgement. The goal is to reduce repetitive copy-paste work, standardize research fields, and make creator evaluation easier to review later.

## 2. Problem Statement

Creator and influencer research is often messy because information is scattered across platforms and manually maintained in spreadsheets.

Common workflow problems include:

- Researchers repeatedly copy profile links, follower counts, bios, and contact information by hand.
- Different teammates record different fields, making comparison difficult.
- Fit judgement is often vague and not tied to concrete evidence.
- Teams lose track of which post, video, or profile detail supported a recommendation.
- Google Sheets are convenient but require consistent structure to stay useful.
- Small teams need lightweight tooling without setting up a full database or CRM.

Creator Research Assistant turns this into a more structured flow: capture, review, explain, and save.

## 3. Target Users

This tool is useful for:

- Creator partnerships teams researching potential collaborators.
- Influencer marketing teams building campaign candidate lists.
- Founder-led growth teams looking for relevant creators or community voices.
- Indie hackers and small teams who manage outreach in Google Sheets.
- Researchers creating structured creator databases from public profiles.
- Operators who want a repeatable workflow without buying a full CRM.

## 4. Core User Journey

```text
User configures project context
        ↓
User opens a supported creator profile page
        ↓
User clicks the Chrome Extension
        ↓
Extension captures public profile fields and visible recent content
        ↓
Extension generates lightweight research suggestions
        ↓
User reviews and edits the form
        ↓
User saves the record to Google Sheets
        ↓
Team reviews the sourcing queue and decides next steps
```

## 5. Core Use Cases

### 5.1 Capture Creator Profile Information

The extension captures basic public information from supported platforms when available:

- Creator name or handle
- Platform
- Profile URL
- Follower or subscriber count
- Profile bio
- Public contact information
- Evidence URL
- Recent visible posts or videos

### 5.2 Standardize Creator Research

The popup form guides users to fill the same structure every time:

- Category and sub-category
- Region
- Industry or niche
- Creator role
- Content focus
- Evidence posts
- Audience hypothesis
- Fit reason
- Outreach angle

This makes later review easier because each row follows the same research model.

### 5.3 Evaluate Project Fit

Users define a `Project Brief` and `Target Audience` in extension options. The extension uses that context to generate a lightweight project-fit suggestion.

The result is stored as:

- `business_fit`: Yes, No, or Needs Review
- `fit_reason`: explanation tied to captured public evidence

This is intentionally conservative. If recent content is unavailable, the extension marks the record as `Needs Review` rather than pretending to know.

### 5.4 Save to Google Sheets

The extension writes records to a Google Sheet tab named `sourcing_queue` through a Google Apps Script Web App.

The Apps Script writer:

- Initializes headers automatically
- Adds missing columns when custom question outputs are used
- Deduplicates records by `platform + profile_url`
- Returns JSON for both health checks and submissions

## 6. Product Principles

### Manual-first, Not Crawler-first

The user must manually open a profile page and click the extension. The product does not run background crawling or bulk scraping.

### Public Data Only

The tool is designed to capture public information visible on the page the user opened. It does not bypass login gates, paywalls, or platform restrictions.

### Human Review Required

Generated fields are suggestions. Users should review and edit them before saving or using them for outreach.

### Lightweight and Portable

The product uses a Chrome Extension and Google Sheets so non-technical users can run it without deploying a full backend.

### Evidence-driven Research

Research notes should point back to concrete evidence such as a profile URL, bio, or recent post.

## 7. Feature Scope

### Included in MVP

- Chrome Extension Manifest V3
- Manual profile capture
- Supported platforms: Xiaohongshu, Douyin, X/Twitter, YouTube
- Profile field extraction
- Recent visible content extraction when available
- Project Brief and Target Audience settings
- Business Fit and Fit Reason fields
- Category, industry, and role presets
- Custom question templates
- Google Sheets write through Apps Script
- Connection test from Options
- Automatic sheet header initialization
- Duplicate prevention by `platform + profile_url`

### Not Included in MVP

- Bulk crawling
- Background scraping
- User accounts
- Hosted backend
- AI API integration
- Automatic email sending
- Campaign analytics dashboard
- Guaranteed parsing for every platform layout
- Final collaboration decision automation

## 8. Field Model

### Profile Info

These fields describe who the creator is and where the information came from.

| Field | Purpose |
|---|---|
| `creator_name` | Creator name, handle, or account ID. |
| `platform` | Source platform. |
| `profile_url` | Public profile URL. |
| `follower_count` | Follower or subscriber count. |
| `contact_info` | Public email, phone, or social contact when visible. |
| `evidence_url` | URL used as evidence, usually the current profile page. |

### Classification

These fields help users group creators for filtering and comparison.

| Field | Purpose |
|---|---|
| `category` | Main research category. |
| `sub_category` | More specific content or campaign category. |
| `region` | Region label such as CN, Overseas, or Other. |
| `industry_niche` | Industry or niche associated with the creator. |
| `creator_role` | Creator identity, such as educator, founder, developer, or storyteller. |

### Project Fit

These fields connect the creator to the user's project or campaign context.

| Field | Purpose |
|---|---|
| `project_brief` | User-defined project, product, or campaign objective. |
| `target_audience` | Audience the user hopes to reach. |
| `business_fit` | Fit assessment: Yes, No, or Needs Review. |
| `fit_reason` | Reason why the creator fits, does not fit, or needs review. |

### Research Summary

These fields explain what the creator talks about and why they may be relevant.

| Field | Purpose |
|---|---|
| `profile_bio` | Public profile bio captured from the page. |
| `content_focus` | Summary of visible recent content themes. |
| `evidence_posts` | Posts or videos used as evidence. |
| `audience_hypothesis` | Hypothesis about the creator's likely audience. |
| `outreach_angle` | Suggested opening angle for outreach. |
| `recent_posts_json` | Raw captured recent posts for review and debugging. |

### System Fields

These fields support tracking, review, and operations.

| Field | Purpose |
|---|---|
| `record_id` | Auto-generated record ID. |
| `source_batch` | Optional campaign, project, or sourcing round label. |
| `source_url` | Original source URL, defaulting to the evidence URL. |
| `collected_at` | Capture date. |
| `review_status` | Review status, defaulting to pending. |
| `researcher` | Person or team that captured the record. |
| `research_note` | Optional manual note. |
| `contact_status` | Outreach status, defaulting to Not Started. |

## 9. User Experience Design

### Popup Form

The popup is grouped into sections to reduce the cognitive load of a long form:

- Profile Info
- Classification
- Project Fit
- Research Summary
- System Fields

The popup also shows required field progress so users know why a record cannot be saved yet.

### Options Page

The Options page contains setup and reusable context:

- Google Apps Script Web App URL
- Researcher name
- Project Brief
- Target Audience
- Editable category presets
- Custom question templates
- Google Sheet connection test

### Error Handling

The extension should explain errors in user-friendly language:

- If the page is unsupported, ask the user to open a supported creator profile.
- If the content script is not injected, retry automatically.
- If recent posts are unavailable, mark generated fields as Needs Review.
- If Google Sheets connection fails, ask the user to check the `/exec` URL and Web App access setting.

## 10. Data Flow

```text
Profile page
  → content script parses public page content
  → popup form displays parsed fields
  → user edits and confirms fields
  → background service worker normalizes payload
  → Apps Script receives POST request
  → Apps Script validates and writes row
  → Google Sheet sourcing_queue stores record
```

## 11. Trust, Safety, and Privacy

Creator Research Assistant is intentionally limited to manual capture.

The tool should not be used to:

- Crawl platforms in bulk
- Collect private or hidden information
- Bypass platform access controls
- Send automated outreach without review
- Store sensitive personal data without a lawful basis

Users are responsible for complying with platform terms, privacy laws, and internal data policies.

## 12. Success Metrics

For an individual or team using this tool, success can be measured by:

- Reduced time spent copying profile data into spreadsheets
- Higher completion rate of required research fields
- More consistent creator evaluation notes
- Better traceability from fit decisions to evidence URLs or posts
- Faster handoff from research to review or outreach

For the open-source project, success can be measured by:

- New users can install and run the tool from GitHub documentation
- A test record can be saved to Google Sheets without code changes beyond Spreadsheet ID setup
- The field model is understandable without additional explanation
- No private or company-specific information is required to use the tool

## 13. Known Limitations

- Platform DOM structures change frequently, so parsers may need maintenance.
- Some pages lazy-load content, which may result in missing recent posts.
- Follower counts may be displayed differently by platform and locale.
- Rule-based project-fit suggestions are lightweight and should be reviewed.
- Google Apps Script setup is still a manual step and may be confusing for non-technical users.

## 14. Future Improvements

Potential future improvements include:

- First-run setup wizard inside the extension
- Hosted backend to replace manual Apps Script deployment
- One-click Google Sheet template copy
- AI-assisted content summaries and fit reasoning
- More robust platform parsers
- Screenshot or HTML snapshot evidence capture
- CSV export and import
- Team-level project spaces
- Review dashboard for pending, approved, and rejected creators
- Outreach template generation
- Better confidence labels for auto-generated fields

## 15. MVP Acceptance Criteria

The MVP is considered usable when:

- Users can load the extension locally in Chrome.
- Users can configure a Google Apps Script `/exec` URL.
- The connection test returns JSON successfully.
- Users can open a supported creator profile and parse public fields.
- Users can review and edit generated research fields.
- Users can save a record to the `sourcing_queue` Google Sheet tab.
- The sheet initializes headers automatically.
- Duplicate records are skipped by `platform + profile_url`.
- The project can be shared publicly without company-specific or private data.
