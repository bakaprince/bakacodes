# BakaCodes Sync Extension (Manifest V3)

Cross-browser WebExtension for **Firefox**, **Microsoft Edge**, **Opera**, and Chromium browsers.

## What It Syncs
- **LeetCode (`leetcode.com/progress/`)**: Reads your full solved problem list locally from your logged-in tab and marks matching problems across all BakaCodes Problem Sheets.
- **CodeChef (`codechef.com/users/<handle>`)**: Extracts your rating, stars/rank, and total solved count.
- **GeeksforGeeks (`geeksforgeeks.org/user/<handle>`)**: Extracts your solved count and solved problem slugs.
- **HackerRank (`hackerrank.com/profile/<handle>`)**: Extracts your profile handle and solved challenges count.

## Local Testing
- **Firefox:** Open `about:debugging#/runtime/this-firefox` → **Load Temporary Add-on** → select `extension/manifest.json`.
- **Microsoft Edge:** Open `edge://extensions` → enable **Developer mode** → **Load unpacked** → select `extension/`.

## Free Store Publishing (\$0)
- **Firefox Add-ons (AMO):** Zip the contents of `extension/` and upload at `https://addons.mozilla.org/developers/` (\$0).
- **Microsoft Edge Add-ons:** Zip the contents of `extension/` and submit at `https://partner.microsoft.com/en-us/dashboard/microsoftedge/overview` (\$0).
