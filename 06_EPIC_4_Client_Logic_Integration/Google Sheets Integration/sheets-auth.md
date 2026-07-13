# Google Sheets Integration — Setup Guide

FinWise AI stores loan, credit, and EMI assessment records in Google Sheets via a **Google Apps Script webhook**. The Flask backend proxies requests to keep credentials server-side.

## Prerequisites

- Google account with access to Google Sheets
- FinWise AI backend running (`python app.py` in `API Services/`)

## Step 1: Create the Spreadsheet

1. Create a new Google Sheet named **FinWise AI Records**.
2. Add header row in row 1:

   | Timestamp | Type | Name | Income | Amount | Score | Result |
   |-----------|------|------|--------|--------|-------|--------|

## Step 2: Deploy Apps Script Web App

1. In the sheet, go to **Extensions → Apps Script**.
2. Paste the webhook handler:

```javascript
function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var data = JSON.parse(e.postData.contents);
  sheet.appendRow([
    data.timestamp || new Date().toISOString(),
    data.type || "",
    data.name || "",
    data.income || "",
    data.amount || "",
    data.score || "",
    data.result || ""
  ]);
  return ContentService.createTextOutput(JSON.stringify({ success: true }))
    .setMimeType(ContentService.MimeType.JSON);
}
```

3. Click **Deploy → New deployment → Web app**.
4. Set **Execute as**: Me · **Who has access**: Anyone
5. Copy the deployment **Web app URL**.

## Step 3: Configure Backend

Add the webhook URL to your environment (`.env` or system vars):

```env
GOOGLE_SHEETS_WEBHOOK_URL=https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec
```

Restart the Flask server. Verify with:

```bash
curl http://localhost:5000/api/health
```

Response should show `"sheets_configured": true`.

## Step 4: Frontend Usage

Include `sheets-service.js` and call from your pages:

```javascript
// After a loan eligibility check
await SheetsService.storeLoanResult(eligibilityData, formInput);

// View recent records on admin/history page
await SheetsService.renderRecentRecords("#records-table");
```

## Fallback Behavior

If `GOOGLE_SHEETS_WEBHOOK_URL` is not set, records are saved locally to `data/sheet_exports.json`. The UI shows an info toast indicating local storage mode.

## Security Notes

- Never expose the webhook URL in frontend source code — it is read only by the backend.
- Restrict Apps Script deployment access in production if your use case allows authenticated-only writes.
- Rotate the deployment if the URL is accidentally leaked.
