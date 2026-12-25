# Website quote requests → private Google Sheet + text message

**Deployment status (December 25, 2026):** The private Google Sheet and write-only Apps Script web app are deployed. The public submission URL is configured in `lead-config.js` on this draft branch. A fictional request was run twice through the receiver function; both returned success and exactly one row appeared in the private sheet. The remaining pre-launch check is a real browser form submission and mobile SMS draft test after the owner approves publishing. The test row is labelled TEST. Do not publish a spreadsheet or put a Google API key, spreadsheet ID or account credentials into a public repository.

1. Create a private Google Sheet named **Los Bros Landscaping — Website Leads**. Keep its sharing restricted to authorized business users.
2. Open Extensions → Apps Script in that sheet. Paste the contents of `google-sheets-leads.gs`. Save and run `setupLeadSheet` once, reviewing Google's broad spreadsheet access permission before allowing it. The script itself writes only to the designated lead sheet. This creates the Website Leads tab and saves its ID in private script properties.
3. Deploy → New deployment → Web app. Execute as the spreadsheet owner; allow access to Anyone if the account permits it. This makes the validated, rate-limited POST receiver publicly reachable, **not the spreadsheet itself**. The script does not expose a read endpoint.
4. Copy the deployed `https://script.google.com/macros/s/.../exec` URL into `lead-config.js` as `endpoint`. Do not use the development URL. If the public domain changes, update SITE in the script, then redeploy.
5. Before promoting changes or starting ads, use a preview or approved release and a fictional request to verify the normal flow: customer submits, Google Sheet shows exactly one new row, a prefilled SMS opens, and the customer presses Send. Check iPhone, Android and a desktop browser. Try an unavailable endpoint, verify the SMS fallback, and check that no customer information is exposed in URLs. Delete your fictional test row if desired.
6. Monitor incoming leads, spam and script quotas. If the endpoint is abused, disable the deployment, leave the website's SMS fallback active, and add verified bot protection before re-enabling it.

The sheet records a lead, not SMS delivery. A customer still must press Send to deliver a text. No personal details are logged in the public repository. The receiver accepts no uploaded photos; customers can attach photos to their own text message.

For advertising, use a URL such as `https://losbroslandscaping.com/contact.html?service=Yard-Cleanup&utm_source=facebook&utm_campaign=january-cleanups#quoteForm`. Source and campaign are recorded with the lead when the receiver is enabled.
