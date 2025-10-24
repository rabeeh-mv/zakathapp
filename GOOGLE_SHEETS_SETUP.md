# Google Sheets Integration Setup Instructions

## Step 1: Make Your Google Sheet Public

1. Open your Google Sheet
2. Click **File** → **Share** → **Publish to web**
3. In the dialog:
   - Choose the specific sheet/tab (e.g., "Sheet1")
   - Select "Web page" or "Comma-separated values (.csv)"
   - Click **Publish**

## Step 2: Get Your Sheet ID

Your Google Sheet URL looks like:
```
https://docs.google.com/spreadsheets/d/1ABC123xyz456DEF/edit#gid=0
```

The **Sheet ID** is the part between `/d/` and `/edit`:
```
1ABC123xyz456DEF
```

## Step 3: Update the .env.local File

1. Open the file: `.env.local` in your project root
2. Replace `YOUR_SHEET_ID` with your actual Sheet ID
3. Replace `Sheet1` with your actual sheet tab name (if different)

Example:
```
NEXT_PUBLIC_GOOGLE_SHEET_URL=https://docs.google.com/spreadsheets/d/1ABC123xyz456DEF/gviz/tq?tqx=out:json&sheet=Sheet1
```

## Step 4: Verify Your Sheet Structure

Make sure your Google Sheet has this exact structure:

| items  | (INR) 1gram | date                | 1 gram |
|--------|-------------|---------------------|--------|
| gold   | ₹12,437     | 24/10/2025 20:26:30 | 12437  |
| silver | ₹155        | 24/10/2025 20:26:30 | 155    |

**Important:**
- The app reads from the **4th column** (index 3) labeled "1 gram"
- Row 2 should contain gold price
- Row 3 should contain silver price
- Values should be numeric (without currency symbols or commas)

## Step 5: Restart the Development Server

After updating `.env.local`, restart your Next.js server:

```bash
# Stop the current server (Ctrl+C)
# Then run:
npm run dev
```

## Step 6: Test the Integration

1. Open your app in the browser
2. Click the "🔄 Fetch Live Rates" button
3. The gold and silver rates should update automatically
4. You'll see "Last updated: [timestamp]" below the button

## Troubleshooting

### If rates don't update:

1. **Check console for errors**: Open browser DevTools (F12) and check the Console tab
2. **Verify Sheet URL**: Make sure the URL in `.env.local` is correct
3. **Check Sheet permissions**: Ensure the sheet is published to the web
4. **Check data format**: Ensure column 4 has numeric values without symbols

### Test the API directly:

Visit: `http://localhost:3000/api/rates`

You should see:
```json
{
  "gold": 12437,
  "silver": 155,
  "lastUpdated": "2025-10-24T..."
}
```

## Auto-Update Feature (Optional)

To automatically fetch rates every few minutes, you can add this to the component.

The current implementation:
- Fetches rates when the page loads
- Allows manual refresh with the "Fetch Live Rates" button
- Saves rates to localStorage

## Security Note

This method works for public data only. For private sheets, you'd need to:
1. Use Google Sheets API with authentication
2. Set up a service account
3. Store credentials securely

For most use cases, a public sheet is sufficient for displaying live gold/silver prices.
