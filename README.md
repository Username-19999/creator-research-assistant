# Creator Research Assistant

Creator Research Assistant is a lightweight Chrome Extension for manual creator research. It helps you capture public creator profile information, summarize visible content, evaluate project fit, and save structured records into Google Sheets.

It is designed for creator partnerships, influencer sourcing, campaign planning, founder-led growth, and lightweight outreach workflows.

> This tool is not a bulk crawler. It only captures public information from pages you manually open and review.

## Who This Is For

- Creator partnership teams building candidate lists
- Marketing teams researching creator fit for campaigns
- Founders and operators managing outreach in Google Sheets
- Researchers who want a structured creator database
- Indie hackers and small teams who do not want to set up a full CRM

## What It Does

- Captures public creator profile information from supported pages
- Supports Xiaohongshu, Douyin, X/Twitter, and YouTube
- Extracts basic fields such as creator name, profile URL, follower count, profile bio, contact info, and recent visible content when available
- Structures research fields such as content focus, evidence posts, audience hypothesis, business fit, fit reason, and outreach angle
- Saves records into a Google Sheet tab named `sourcing_queue`
- Lets users configure their own project brief, target audience, category presets, and custom research questions

## What It Does Not Do

- It does not run automated background scraping
- It does not crawl creators in bulk
- It does not bypass platform access controls, paywalls, or login restrictions
- It does not guarantee perfect parsing on every platform layout
- It does not replace human review before outreach

## Demo

The screenshots below use a public profile page only as a demo. Generated research fields are examples and should be manually reviewed before use.

### 1. Capture Public Creator Profile Information

![Profile capture demo](docs/images/demo-profile-capture.png)

### 2. Review Project Fit

![Project fit demo](docs/images/demo-project-fit.png)

### 3. Generate Structured Research Notes

![Research summary demo](docs/images/demo-research-summary.png)

## Quick Install

1. Download this repository as a ZIP file from GitHub.
2. Unzip it on your computer.
3. Open Chrome and go to `chrome://extensions`.
4. Turn on `Developer mode`.
5. Click `Load unpacked`.
6. Select the `extension` folder inside this project.
7. Create a Google Sheet with a tab named `sourcing_queue`.
8. Deploy the Apps Script writer from `extension/docs/google_apps_script_queue_writer.gs`.
9. Paste the deployed `/exec` URL into the extension Options page.
10. Open a supported creator profile, click the extension, review the fields, and click `Save to Google Sheet`.

See [docs/setup.md](docs/setup.md) for the complete step-by-step setup guide.

## Field Overview

| Field Group | Purpose |
|---|---|
| Profile Info | Captures who the creator is and where the evidence came from. |
| Classification | Helps group creators by category, region, niche, and role. |
| Project Fit | Uses your project brief and target audience to evaluate relevance. |
| Research Summary | Summarizes content themes, evidence posts, likely audience, and outreach angle. |
| System Fields | Supports tracking, review status, batch labels, and operational notes. |

See [docs/field_dictionary.md](docs/field_dictionary.md) for the full field dictionary.

## Tech Stack

- Chrome Extension Manifest V3
- JavaScript
- Google Apps Script Web App
- Google Sheets

## Repository Structure

```text
creator-research-assistant/
  extension/
    manifest.json
    src/
    docs/google_apps_script_queue_writer.gs
  sample_data/
    sourcing_queue_sample.csv
  docs/
    setup.md
    field_dictionary.md
    product_spec.md
    architecture.md
    images/
  README.md
  .gitignore
  LICENSE
```

## Privacy Notes

Creator Research Assistant is intentionally built as a manual capture tool. It only acts when the user opens the extension on a supported page. Users are responsible for following each platform's terms and applicable privacy laws.

## License

MIT
