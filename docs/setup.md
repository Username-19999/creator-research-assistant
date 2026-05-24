# Setup Guide

This guide is written for someone who has never installed a local Chrome Extension before. Follow the steps in order.

## What You Need Before Starting

- Google Chrome
- A Google account
- A Google Sheet where you want to store creator research records
- This project downloaded to your computer

## 1. Download the Project from GitHub

1. Open the GitHub repository page.
2. Click the green `Code` button.
3. Click `Download ZIP`.
4. Unzip the downloaded file.
5. You should see a folder named something like `creator-research-assistant`.

Important: do not select the whole ZIP file when loading the extension. Chrome needs the unzipped `extension` folder.

## 2. Install the Chrome Extension Locally

1. Open Chrome.
2. Go to this page:

```text
chrome://extensions
```

3. Turn on `Developer mode` in the top-right corner.
4. Click `Load unpacked`.
5. Select this folder:

```text
creator-research-assistant/extension
```

6. You should now see `Creator Research Assistant` in your Chrome extensions list.
7. Click the puzzle-piece icon in Chrome and pin `Creator Research Assistant` to your toolbar.

## 3. Create Your Google Sheet

1. Create a new Google Sheet.
2. Rename the first tab to:

```text
sourcing_queue
```

3. Copy the Spreadsheet ID from the Google Sheet URL.

Example URL:

```text
https://docs.google.com/spreadsheets/d/SPREADSHEET_ID/edit
```

Only copy the middle part where `SPREADSHEET_ID` appears.

## 4. Add the Google Apps Script Writer

1. In your Google Sheet, click `Extensions`.
2. Click `Apps Script`.
3. Delete any starter code in the editor.
4. Open this file from the downloaded project:

```text
creator-research-assistant/extension/docs/google_apps_script_queue_writer.gs
```

5. Copy all code from that file.
6. Paste it into the Apps Script editor.
7. Find this line:

```javascript
const SPREADSHEET_ID = 'REPLACE_WITH_YOUR_SPREADSHEET_ID';
```

8. Replace `REPLACE_WITH_YOUR_SPREADSHEET_ID` with your real Spreadsheet ID.
9. Confirm this line still says:

```javascript
const SHEET_NAME = 'sourcing_queue';
```

10. Click the save icon.

## 5. Deploy the Apps Script as a Web App

1. In Apps Script, click `Deploy`.
2. Click `New deployment`.
3. Click the gear icon or `Select type`.
4. Choose `Web app`.
5. Set `Execute as` to:

```text
Me
```

6. Set `Who has access` to:

```text
Anyone with the link
```

7. Click `Deploy`.
8. Google will ask you to authorize access.

If you see `Google hasn't verified this app`:

1. Click `Advanced`.
2. Click `Go to [your project name]`.
3. Continue the authorization flow.

This warning appears because this is your own local Apps Script, not a Google-verified public app.

9. After deployment succeeds, copy the Web App URL.
10. Make sure the URL ends with:

```text
/exec
```

Do not use a `/dev` URL for normal extension setup.

## 6. Configure Extension Options

1. Open Chrome and go to:

```text
chrome://extensions
```

2. Find `Creator Research Assistant`.
3. Click `Details`.
4. Click `Extension options`.
5. Paste your Apps Script `/exec` URL into the Web App URL field.
6. Fill in `Researcher Name` if you want your name saved with each row.
7. Fill in `Project Brief`.

Example:

```text
We are researching creators who talk about practical AI tools, productivity workflows, and creator business workflows.
```

8. Fill in `Target Audience`.

Example:

```text
Founders, creators, operators, and knowledge workers who actively try new software tools.
```

9. Click `Save Options`.
10. Click `Test Google Sheet Connection`.

A successful test should say something like:

```text
Connection OK. Sheet tab: sourcing_queue
```

If the connection test works but the popup still says setup is missing, click `Save Options` again, then reload the extension from `chrome://extensions`.

## 7. Use the Extension

1. Open a supported creator profile page on one of these platforms:

```text
X/Twitter
YouTube
Xiaohongshu
Douyin
```

2. Click the `Creator Research Assistant` icon in Chrome.
3. Review the captured fields.
4. Fill any missing required fields.
5. Select or adjust category, region, industry, and creator role.
6. Review generated fields such as:

```text
Content Focus
Evidence Posts
Business Fit
Fit Reason
Audience Hypothesis
Outreach Angle
```

7. Click `Save to Google Sheet`.
8. Open your Google Sheet and check the `sourcing_queue` tab.

## 8. If Recent Posts Are Missing

Some platforms lazy-load posts or change their page structure often. If the extension says recent posts are missing:

1. Scroll the creator profile page until posts are visible.
2. Wait a few seconds for the page to finish loading.
3. Open the extension again, or click `Re-Parse`.
4. If posts are still missing, manually fill `Content Focus` and `Evidence Posts` before saving.

This is expected sometimes. The extension is designed for manual review, not fully automated scraping.

## Troubleshooting

### The Web App URL shows `Script function not found: doGet`

You probably deployed old or incomplete Apps Script code. Save the full script, create a new deployment version, and use the newest `/exec` URL.

### The extension says the sheet endpoint did not return JSON

Check these items:

- You pasted the `/exec` URL, not the Apps Script editor URL.
- The Web App access is set to `Anyone with the link`.
- You deployed after pasting the latest code.
- You clicked `Save Options` after pasting the URL.

### The Google Sheet stays empty

Check these items:

- Your tab is named exactly `sourcing_queue`.
- Your Spreadsheet ID is correct in Apps Script.
- The extension shows `Save to Google Sheet` success.
- Your Apps Script deployment is the latest version.

### The extension cannot parse the current page

Try these steps:

- Confirm the page is a supported creator profile page.
- Refresh the creator profile page.
- Reload the extension from `chrome://extensions`.
- Open the extension again.

### I updated the extension files but nothing changed

Chrome does not automatically reload local extension files. Go to `chrome://extensions` and click the reload icon on `Creator Research Assistant`.
