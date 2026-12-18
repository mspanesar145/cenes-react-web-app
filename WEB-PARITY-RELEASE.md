# Cenes web — mobile feature parity release

## Scope
This full source release is based on the supplied Web-Archive.zip and the previously supplied mobile consolidated v2, Python AI v3 staging, and Event service source. No backend, AWS, IAM, secret, Kafka, or production infrastructure changes are required for this frontend release if the referenced API versions are already deployed. Existing deployment configuration is preserved; the supplied web archive did not contain a GitHub workflow.

### Updated
- AI assistant: grouped quick prompts, multi-day intelligent planning, personal Me Time, majority-friendly planning, custom party/celebration date and category filters, dinner planning with optional specific friends, structured result cards, authenticated thumbnails, and event detail links.
- AI conversation IDs, structured planning context, history list/restore/delete; retry retains structured inputs. A conversation stays mounted when opening a result or reviewing a draft. No index-refresh button.
- Review event draft: authenticated AI-provided guest IDs are preselected (not guessed from free text), the event time zone and overnight end dates are retained, and Me Time is private with no other members or location. Users can review and edit before saving.
- Event creation: invitation preview, default invitation art copied from the supplied mobile project (not stored as an uploaded image), Google Places backend search with debouncing/session tokens, explicit mock labels, custom location, and clearing location; submitted location type/place ID follow the existing event API.
- Event editing: guest additions/removals use the existing member APIs, with a warning and retry if the event save succeeded but guest reconciliation did not. Membership must have loaded successfully before editing the guest list.
- Event views: paginated list including declined responses, accepted/pending/declined upcoming tabs and counts, plus prior past/mine/cancelled filters. Dashboard/calendar schedule excludes unaccepted invitations; pending invitations remain in the dashboard. Refresh events retrieves current backend data.
- Notification event links can load a detail by ID if not already in the list.

### Intentionally unchanged / limitations
- Native phonebook contact sync and native push permissions are mobile-platform features; web still uses existing friends and in-app notifications. External calendar integration remains disabled/not implemented in this release, consistent with the previous scope decision. AI image generation, premium templates, and subscription/payment features remain deferred. Existing demo admin metrics are not production analytics.
- Google Places live results require the existing backend key/billing/configuration; custom location and mock search remain available according to backend settings. Browser receives no API key. The preview uses the mobile default invitation image, not generated art.
- AI uses the normal JSON chat endpoint, as the mobile v2 did. It doesn't consume the experimental SSE endpoint. Backend is authoritative for availability, limits, history, guest eligibility and resource authorization. Partial-availability suggestions are displayed but do not have a review button, matching the referenced mobile implementation.
- The monthly predictive calendar supports same-day ranges only; overnight and multi-day event drafts can still be reviewed and saved.
- Build and pure helper tests passed locally. No AWS environment or authenticated user data was accessed. The end-to-end browser and live staging checks must still be performed.

## Local verification
Use the project root (the folder containing package.json).
```bash
npm ci
npm test
npm run build
npm run dev
```
The supplied Vite config continues to proxy /api to staging by default. Use your existing environment configuration; do not put OpenAI or private Google API keys in a browser VITE variable.

## Staging deployment (web repository only)
1. Copy the ZIP contents into the existing checkout, keeping the existing .git directory, .github/workflows and deployment environment files. Do not delete production or staging secrets.
2. Run the commands above. Open the app on staging/local and complete the test checklist below.
3. Review git diff / git status, commit only intended changes, and push to master using the existing staging web deployment pipeline. If the pipeline triggers on master, the push deploys immediately to staging; do not push until ready. Do not create a Prod environment or production AWS resources.

## Staging acceptance checklist
- Log in using your existing test accounts. Ensure web and phone see the same accepted and pending invitations; refresh events after creating on the phone.
- In AI: ask "Find the best time to meet all my friends next week"; confirm appropriate dates and availability. Select specific friends in dinner planning; ensure the selection is applied. Try a custom celebration range. Open a search result and return to AI.
- Open a recommendation draft. Verify the title, date, end date, time zone, description and selected guest names. Return to AI and verify conversation remains. Preview invitation; default image should match mobile. Save once and verify both devices show the new event.
- Generate a Me Time draft, verify private status, no location/guests, and save. Confirm a friend's predictive calendar sees busy only.
- Start a new AI chat, restore a saved conversation, continue with a follow-up, delete a disposable chat. Confirm log out doesn't show the previous user's conversation.
- Search a location using the existing Google Maps backend (mock or live as configured), verify the place type and ID on save; check custom location, clear, and edit. Live provider may be unavailable without billing.
- Change guest selection on a disposable existing event and verify updated member list; try declining an upcoming invitation and verify accepted/pending/declined filters and calendar.
- Check event images/default artwork and invitation preview at desktop and mobile widths.
