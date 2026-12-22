# One Search
Five people ask and the city searches once.

## The problem

Anyone can ask a city for its records, such as video or data, and the law sets a deadline for the answer. Different people often want the same thing, so staff can end up hunting for it twice.

## What it does

- It turns a long letter into a short list, with the legal due date worked out.

![A six-item letter split into a list, with its due date](devpost/gallery-1-letter-prepared.png)

- It spots when two people want the same records, and shows why.

![Two requests matched by place, date and time](devpost/gallery-2-same-records.png)

- Staff release the file once, and each person gets their own reply.

![One release, with a separate reply for each person](devpost/gallery-3-release-to-each.png)

- The next person who asks gets a link, once staff click Send.

![A new request with its answer ready to send](devpost/gallery-4-next-request-answered.png)

- Staff can ask Rovo, Atlassian's AI helper, which requests one search can answer. Say yes, confirm, and it starts one task.

![Rovo finds the overlaps, asks for a confirmation, and creates one task](devpost/gallery-5-today-and-rovo.png)

The screens show a demo site with real requests from Chicago's public logs, names removed. The last request and the released file are stand-ins. The City of Chicago is not a customer.

## How it's built

One app on Forge, Atlassian's app platform, working inside Jira Service Management (requests) and Confluence (published records). AI splits the letters, rules work out the dates, and a person clicks before anything is sent.

![How the parts fit together](devpost/diagram-architecture.png)

## Try it

- [Install the app](https://developer.atlassian.com/console/install/d6488451-8ff1-424f-8813-72b963453509?signature=AYABeAu%2BZRV9BBMeqLsNQjVi6KYAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBnE6NFW3OKv%2FMjcMs9lP0EAAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDOCPavY1rxt3KqbShwIBEIA7YfOFpCfr3jC3AAWsk3vcGISRJppzjFqibp4IeMiS4nNa7YECYrzTCQSFK2P0RGC%2BtpdrewCCNOEeXM4AB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgHLwl2ASsMgrSy%2FBGywKDxjAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMg25rwSUzSn34ZLHKAgEQgDtI%2BWdJDv5brei4ci8zApQ6ThRD0dMHsbvLsdAy1LAVjhDDCYpbWYDcVV9F5mRX5Zzhd2aLRPxTg9pRwQAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAeEansp1eS%2F70EHTZyoCQjgAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAy1ab07XG4lPLEg2zUCARCAOx7bE4wpEmdMbKxLEPnSPm4emhbCz9URHFcjYgemxVSiZNbVrug%2BxAD1mZ5sAdxLTFlB42DLyePqBKEwAgAAAAAMAAAQAAAAAAAAAAAAAAAAAOACJNtR1X0uD5YkIWewpTX%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADIaOqDIfBcKgMj%2FEv7HER2POEYO7BHD9odEzdl6en2x9k%2B%2FclbUgvqtKkX7ltfHQ8UYVBOaPDblxDiHkR1PVIQIkC4%3D&product=jira&product=confluence)
- [Code on GitHub](https://github.com/thexplorers42/records-desk)
- To use it from other AI apps (through MCP, a standard way to connect them), a site admin opens admin.atlassian.com → Apps → Sites → your site → Connected apps → One Search → View app details → Expose tools to MCP-compatible apps → Enable tools → Enable.
- [Step-by-step guide for judges](https://github.com/thexplorers42/records-desk/blob/main/submission/JUDGE-INSTALL.md)

## Category and bonus

Category: Apps for Business Teams. Bonus prize: Best Agents.

The One Search agent in Rovo finds requests that want the same records, keeps a look-alike with a different time apart, and shows a review card. Only after a person confirms does it create one search task for all of them. [See the real run](https://github.com/thexplorers42/records-desk/blob/main/submission/proof/rovo-shared-search-production-2026-12-22.txt).
