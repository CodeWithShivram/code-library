# Requirements

CodeLibrary is a publicly accessible coding problem and solution library.
Visitors browse without accounts, advertisements, or subscriptions. Only the
authorized GitHub account may manage and publish content. Operate within
provider free tiers and keep the last successful public site available during
admin outages or failed deployments.

## Public site

| ID | Requirement |
| --- | --- |
| PUB-01 | Homepage navigation by topic and subtopic, with individual problem pages. |
| PUB-02 | Show Markdown statements, examples, constraints, and multiple language solutions with syntax highlighting, copy controls, and time and space complexity per solution. |
| PUB-03 | Provide instant full-text search and filters by topic, subtopic, difficulty, and tag. |
| PUB-04 | Support light and dark themes, mobile and desktop layouts, and accessible keyboard navigation. |
| PUB-05 | Use stable SEO-friendly URLs, metadata, sitemap, and robots.txt. Set up Google Search Console after launch approval. |
| PUB-06 | Automatically deploy approved content and keep the public site static and independent of the admin API. |

## Admin

| ID | Requirement |
| --- | --- |
| ADM-01 | Provide secure login and logout and a dashboard with content counts and deployment status. |
| ADM-02 | Let the administrator create, edit, and delete topics, subtopics, and problems, and manage difficulty, tags, and multiple solutions with per-solution complexity. |
| ADM-03 | Provide Markdown editing, syntax-aware code editing, and live preview before publication. |
| ADM-04 | Support bounded bulk Markdown upload, duplicate detection, and clear item-level validation and errors. |
| ADM-05 | Keep drafts private and display the draft, publishing, published, and deployment-failed states. Automatically deploy approved changes and report outcomes. |
| ADM-06 | Show content version history and support confirmed rollback and deletion. |

The [architecture](ARCHITECTURE.md), [content schema](CONTENT_SCHEMA.md),
[security requirements](SECURITY.md), and [test plan](TESTING.md) define the
data and operational constraints used to accept these requirements.
