# Privacy Policy — Vision Select

_Last updated: 11 October 2026_

Vision Select is a browser extension that lets you select an area of a web page and search it with Google Lens. This policy explains what happens to your data.

## What the extension handles

- **The area you select.** When you click "Select Area", the extension takes a screenshot of the visible tab and crops it to the area you drew. This happens entirely inside your browser.
- **Your optional question.** If you type a question (for example "Where can I buy this?"), it is sent together with the image.

## Where it goes

- The cropped image and your question are kept in the browser's local extension storage for a moment, only so the extension can open the Google Lens search in a new tab. They are **deleted from that storage right before** the search is sent.
- They are then sent **only to Google Lens** (`lens.google.com`), and only when you click search. Google's handling of that search is covered by [Google's Privacy Policy](https://policies.google.com/privacy).

## What the extension does not do

- It does not send your data to the developer or to any server other than Google Lens.
- It has no analytics, tracking, ads or cookies of its own.
- It does not read or store your browsing history.
- It does not run on a page until you start a selection.

## Permissions and why they are needed

| Permission | Why |
| --- | --- |
| `activeTab`, `scripting` | To show the selection overlay on the page you are viewing, only after you click the extension. |
| `tabs` | To take a screenshot of the visible tab and open the Google Lens results in a new tab. |
| `storage` | To pass the cropped image to the Google Lens tab for a moment (deleted right away). |
| Access to `lens.google.com` and `www.google.com` | To send your search to Google Lens. |

## Contact

Questions about this policy: open an issue at https://github.com/ayushsaini9294/Circle-to-Search-for-PCs/issues
