# Privacy: One Search

One Search is a hackathon entry (Atlassian Codegeist 2026), built on Atlassian Forge.

- **What it stores:** request records and settings in Forge storage and Jira issue properties, including the account IDs of people who act on them, and, per account ID, the date each screen's first-run tour was shown.
- **Where:** only inside Atlassian: the app's Forge storage and your own site (work items, comments and issue properties). There is no outside server run by us.
- **Data leaving Atlassian:** none. The app makes no calls outside Atlassian; text reading uses Atlassian's Forge LLM.
- **Who can see it:** people on your site, with Jira's own permissions. We (the developers) cannot read your data.
- **Deleting it:** uninstalling the app deletes its Forge storage. Work items it created stay on your site until you delete them.
- **Contact:** open an issue on this repository.

No warranty: this is a hackathon project, provided as is.
