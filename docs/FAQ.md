# Frequently Asked Questions (FAQ) — Scopely

### What is Scopely?
Scopely is a scope-clarification workspace that turns vague client emails, chat threads, or discovery notes into structured project briefs, separating confirmed facts from assumptions and missing information.

### How does Scopely prevent AI hallucinations?
Scopely enforces a strict **quote-verification rule**: every `Confirmed` or `Unclear` finding must carry a verbatim substring quote from your original request. Any finding without a matching quote is rejected by the server, and `Missing` items are never filled in with guesses—they are labelled **To be confirmed**.

### Does Scopely replace project managers or formal contracts?
No. Scopely is a decision-support tool that speeds up pre-sales intake and requirement auditing. Human judgment is still required for technical feasibility, pricing, timelines, and legal Statements of Work (SOWs).

### Do I need an account?
No account is required right now. Your workspace is tied to an anonymous browser session cookie and local browser storage. Note that clearing cookies/site data or switching devices will start a new workspace.

### Is my project request sent to an AI provider?
In live API mode, your project request text is sent over HTTPS to Scopely's backend and the configured AI provider solely to generate your analysis. Request bodies are never written to server logs. In local mock mode, requests stay inside your browser.

### Can I delete my data?
Yes. You can clear your local workspace history from **Recent Activity -> Clear local history**, and API-backed projects support deletion via `DELETE /api/v1/projects/:id`.

### Can I export briefs to PDF or Word?
Not yet. File export and reusable templates are visibly marked **Soon** in the workspace. Today, you can copy the formatted brief and clarification questions to your clipboard in one click.

### How much does Scopely cost?
Scopely is currently free during pre-launch preparation and pilot testing. Paid plans are not yet active.
