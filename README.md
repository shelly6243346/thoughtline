# Thoughtline

Thoughtline is a LinkedIn ghostwriting studio for founders, consultants, coaches, and B2B experts. It turns voice-note transcripts, wins, opinions, and lessons into posts that stay close to the user's own voice, suggests comments for posts in their niche, and keeps a publishing calendar.

It never auto-posts. There is no LinkedIn API and no scraping. The human reviews, edits, and copies or approves every draft.

This repository is a static demo: HTML, CSS, and vanilla JavaScript. Drafts are generated locally in the browser from templates and the saved voice profile. A note in the studio says: **Demo mode: drafts generated locally in your browser.**

## Screenshots

Landing page:

![Thoughtline landing page](docs/landing.png)

Studio:

![Thoughtline studio voice profile](docs/app.png)

## Pain point

People who sell expertise often have the stories and still skip publishing. Client work fills the day, generic AI drafts sound borrowed, and a few strong posts are followed by silence. Thoughtline is built for that gap: capture the raw note, draft in a recognizable voice, edit like a person, and keep a cadence without handing the account to an autoposter.

## Target users

- Founders who want a steady LinkedIn presence without becoming full-time creators
- Consultants and coaches who already explain their work out loud and need a place to turn those notes into posts
- B2B experts who want comments and a calendar, not another blank document

## Why it's fundable now

These sources were checked on 28 December 2026. Numbers below appear only as cited from the linked pages.

- GitHub Trending listed [sergebulaev/linkedin-skills](https://github.com/sergebulaev/linkedin-skills) on the daily chart: [github.com/trending](https://github.com/trending). The repository describes Claude skills that write human-sounding LinkedIn posts, craft comments, analyze a feed, and build a publishing cadence.
- The same trending page also listed [Thysrael/Horizon](https://github.com/Thysrael/Horizon), a personal AI news radar, which matches the broader appetite for personal signal tools.
- LinkedIn's Ruby James wrote that seventy percent of startup GTM leaders in LinkedIn's research plan to maintain or increase investment in founder and executive content over the next year: [5 B2B marketing shifts every startup marketer should know](https://www.linkedin.com/business/marketing/blog/startups/how-is-b2b-marketing-evolving-for-startups). The same finding is discussed in [this LinkedIn article](https://www.linkedin.com/pulse/linkedin-70-startup-gtm-leaders-keep-backing-founder-content-alleyne-8m1nf).
- Pressmaster.ai closed a $4 million seed round led by Anker Capital, according to [Traded](https://traded.co/deals/national/all/raise/pressmaster-ai-secures-4-million-seed-round-led-by-anker-capital-with-29-million-valuation/). Pressmaster sells AI thought-leadership tooling for founders.
- Christian Di Bratto, founder of the Hat Tip ghostwriting agency, posted that the agency closed more than $25K of MRR in six days to ghostwrite founders' LinkedIn content: [x.com/dibratto/status/2136106557377053033](https://x.com/dibratto/status/2136106557377053033).

## How to run

No build step and no API keys.

1. Clone this repository.
2. Open `index.html` in a browser, or serve the folder with any static server.
3. Use **Open the studio** to reach `app/index.html`.

GitHub Pages, once enabled for `main`, is:

[https://shelly6243346.github.io/thoughtline/](https://shelly6243346.github.io/thoughtline/)

The studio stores data in `localStorage`. Sample records are labeled **Sample data**. Use **Reset sample data** to restore them.

## Next steps

- Replace the local template engine with a real model, still keeping human approval before anything is copied out
- Add optional accounts and sync, without posting to LinkedIn
- Let a teammate comment on drafts inside the studio
- Publish a real privacy policy and terms to replace the placeholders

## Live demo

[https://shelly6243346.github.io/thoughtline/](https://shelly6243346.github.io/thoughtline/)
