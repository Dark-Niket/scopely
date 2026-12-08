# Scopely User Guide

Welcome to **Scopely**. Scopely turns informal client emails, chat messages, or discovery call notes into structured, evidence-backed project briefs.

---

## 1. Getting Started

1. Open the Scopely landing page and select **Open Workspace** (or **Analyse a Request**).
2. No account is required right now—your workspace is tied to your browser session.
3. To test the workflow without pasting real client data, select one of the **Example Requests** on the **New Analysis** dashboard.

---

## 2. Creating a Project Analysis

1. Paste the raw client message (up to 4,000 characters) into **Client Project Request**.
   - *Tip:* Include business context, requested features, and any timeline or budget mentions.
   - *Privacy tip:* Remove passwords, API keys, or confidential personal identifiers before pasting.
2. Select **Analyse Request**.
3. Scopely validates your input and runs the analysis pipeline, checking every extracted requirement against the original text.

---

## 3. Understanding Confirmed, Unclear, and Missing

Scopely classifies every finding into one of three categories:

| Status | Meaning | Evidence Rule |
| --- | --- | --- |
| **Confirmed** | Explicitly stated in the client's request. | Always includes a verbatim quote from the original text. |
| **Unclear** | Mentioned, but vague or subjective (e.g., *"modern"*, *"ASAP"*, *"scalable"*). | Includes the exact ambiguous phrase quoted from your request. |
| **Missing** | Important scope detail not mentioned at all (e.g., budget, hosting owner, deadline). | Has **no quote** and is always labelled **To be confirmed**. |

---

## 4. Understanding Supporting Evidence

- On **Analysis Results**, your **Original Request** stays visible alongside the findings.
- Use the **Confirmed / Unclear / Missing** filter tabs to focus on one category at a time.
- If a requirement's wording needs refinement, click **Edit** on any finding to adjust its statement without losing track of the original quote.

---

## 5. Editing a Generated Brief

1. Open **Project Brief** from the workspace sidebar.
2. Review each AI-drafted section (Overview, Objectives, Scope, Timeline, Budget, Constraints).
3. Fields with missing information remain marked **To be confirmed** until you update them.
4. Click **Save Changes** to persist your edits, or **Copy Brief** to copy the formatted text to your clipboard.
   - *Note:* File export (PDF/DOCX) is currently marked **Soon**.

---

## 6. Deliverables & Clarification Questions

- **Deliverables:** Check off items as you confirm or complete them. Progress updates automatically.
- **Questions:** Review prioritised questions (`High`, `Medium`, `Low`), update their review status as you send or resolve them, and use **Copy All Questions** (or copy individually) to paste into an email or Slack message.

---

## 7. Managing Saved Projects & Data

- Up to **8 recent analyses** are listed under **Recent Activity**.
- Clicking **Clear local history** on the Recent Activity page removes saved workspace data from your browser.
- **Important:** Because Scopely currently uses browser-scoped sessions, clearing cookies or switching devices will start a fresh workspace.

---

## 8. Troubleshooting

| Issue | What to Do |
| --- | --- |
| **"Please enter at least 10 characters"** | Paste a slightly longer description of what the project needs to achieve. |
| **Analysis fails or times out** | Check your connection and click **Retry**. Upstream AI providers can occasionally rate-limit requests. |
| **Copy button shows an error** | Your browser may block clipboard access on non-HTTPS origins or without permission. Allow clipboard access or select and copy text manually. |
| **Previous projects disappeared** | Browser site data or cookies may have been cleared, or you opened Scopely on a different browser/device. |
