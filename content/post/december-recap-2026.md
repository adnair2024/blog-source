+++
date = '2026-12-31T20:29:52-06:00'
draft = false
title = 'December Recap - 2026'
type = 'post'
tags = ['coding', 'open-source', 'go', 'linux']
categories = ['Coding']
+++

# December Recap - 2026

Happy New Year! Back on December 18th I set myself a small goal: ship something to one of my own projects every single day. Not a big feature, just a handful of small commits that make a project a little better than it was the day before, all landing as one pull request I'd read and merge myself. I rotated through six repos so nothing sat untouched for too long, and on day two I started a seventh.

I also want to be upfront about how I did it: I used Claude Code for a lot of this. I set up the rotation and the rules for how each project should work, Claude Code did a lot of the actual writing and fixing, and I read every pull request and decided what got merged. Having a second pair of hands meant the small fixes I'd been putting off for months actually got done.

Most of this happened while I was still in India. Here's what came out of the last two weeks of the year.

## The numbers

- 15 pull requests merged
- 129 commits across 7 repos
- 2 new releases of bulwark, 3 of pawl, and term-manga hit 0.3.0

![My GitHub contribution graph for November and December](/images/december-recap-2026/contributions.png)

## bulwark

[bulwark](https://github.com/adnair2024/bulwark) is my read-only Linux hardening auditor with a TUI. It checks a box against CIS-style controls, scores it, and gives you the fix for everything it finds. It kicked off the streak on the 18th and came back around on the 24th.

The first round added four new checks: SUID/SGID programs outside a known-good list, whether `/tmp` and `/dev/shm` are mounted with `nodev`, `nosuid` and `noexec`, password aging defaults, and whether PAM accepts passwords with no quality check at all. It also finally got CI, so gofmt, vet and the race tests run on every push.

The second round was mostly fixing things I got wrong. `sshd_config` lines written as `Key=value` weren't being read, IPv4-mapped loopback listeners in `tcp6` were getting flagged as exposed, and the unattended upgrades check wasn't reading the value apt actually uses. I also added two kernel checks for ptrace scope and unprivileged eBPF, a `bulwark diff` command that compares two JSON reports so you can see if a box got worse, and a help page in the TUI (`?` or `h`) that explains why running it with sudo gives you more coverage. That one has been on my TODO list for a while. It's on 0.4.0 now.

## pawl

[pawl](https://github.com/adnair2024/pawl) is a Claude Code plugin that snapshots the security protections your app already has and blocks a commit if an edit quietly removes one. The name comes from the part of a ratchet that stops it slipping backward.

Both rounds of pawl came from the same idea: spin up a small app in a framework, see what pawl misses, fix it. The first round was Express and Next.js, which turned up guard names like `isLoggedIn` and `requireSignin` it didn't recognize, `route().all()` chains, and Clerk's `createRouteMatcher`. The second round was FastAPI and Django, where it needed to follow `Annotated` aliases like `CurrentUser` back to their `Depends`, understand class-based dependencies, and count decorators wrapped around views in `urls.py`. It also flags database passwords written straight into connection strings now.

Then on the 27th pawl got to 0.2.4, where the git hook checks the staged files instead of whatever is on disk, since that's what a commit actually records.

## term-manga

[term-manga](https://github.com/adnair2024/term-manga) is how I get manga onto my Kindle: search MangaDex and Mangapill, download chapters, convert them with KCC, and add them to Calibre, all from a TUI. It got three pull requests this month, more than anything else.

The first one fixed something embarrassing: the module path was wrong, so `go install` didn't work at all. It also stopped deselected chapters from counting as selected and started rejecting HTML error pages that were getting saved as manga pages. After that came a lot of small things that make it nicer to actually use: `esc` stops a running download, MangaDex retries when it gets a 502 or 503, long titles don't wrap the list anymore, you can type a chapter number to jump to it, and `MANGA_DIR` sets where downloads go. It's on 0.3.0.

## discrypt

[discrypt](https://github.com/adnair2024/discrypt) is my Vencord plugin for end-to-end encrypted Discord messages. It encrypts on your computer before Discord sees anything, and your friend's copy decrypts it.

This was mostly about edge cases in the key exchange. The offer dialog only warns you about a changed key now when it really changed, forgetting a friend also clears their pending offer, and a key that comes back isn't stored twice. The last pull request of the year, on New Year's Eve, fixed edits: editing a message that starts with the plain-text prefix used to encrypt the prefix along with it. It also tells you when the key you were waiting on finally arrives.

## pokevidgen

[pokevidgen](https://github.com/adnair2024/pokevidgen) is my Pokémon team builder that turns a run into a vertical "draft run" video. It got one round this month. The biggest part was locking down the local dashboard so it refuses cross-site form posts and requests with a non-loopback Host header, since anything running a server on your machine should do that. The rest was CI, stopping the data sync from retrying 404s forever, and keeping the job log from cutting lines in half.

## temp.nvim

[temp.nvim](https://github.com/adnair2024/temp.nvim) is the Neovim plugin I [wrote about in September](/post/temp-nvim.html). The funniest fix of the month lives here: `{{timestamp}}` had my UTC offset hardcoded to `-06:00`, which is great if you live in Louisiana, but only in the winter. It uses the real local offset now. It also got `setup()` options for your own templates and an author name, only picks the Hugo template inside a `blog/` or `content/post/` folder, and has actual tests and CI.

## crumbs

I also started a new project on the 19th called [crumbs](https://github.com/adnair2024/crumbs). It's a Go CLI for keeping AI agent context files small, so the agent only loads the notes that matter for what it's working on. Like the rest of the month I built it with Claude Code, and it's the one repo where I credit it as a co-author on the commits. It got four pull requests this month, but it isn't done yet, so it gets its own post once token counting and the TUI land.

## What didn't go to plan

I didn't hit every single day. The 26th was the flight home, and the 28th was my first day back at work, so those two squares stayed empty. Not bad for a streak that started on the other side of the world.

## Wrapping up

The biggest thing I got out of this wasn't the green squares. Coming back to each project every week meant I actually found the bugs I'd been ignoring, and most of these projects have CI and tests now when they didn't before. Doing a little bit every day turned out to be a lot easier than waiting for a free weekend that never comes.

I also think this way of working is where things are heading: a person orchestrating the work, deciding what matters and reviewing what ships, with AI doing a lot of the coding and writing. I'm looking forward to getting a lot deeper into that in 2027.

I'm going to keep the rotation going into January, and crumbs should be ready for its own write-up soon.
