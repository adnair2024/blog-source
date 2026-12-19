+++
date = '2026-12-19T05:21:33+05:30'
draft = false
title = 'Setup Wrap Up - 2026'
type = 'post'
tags = ['notes', 'tools', 'setup']
categories = ['Productivity', 'General']
+++

#   My Setup in 2026

Last year I wrapped up the year with my [stationary](/post/stationary.html), the pens and notebooks I use every morning. This year I wanted to do the same thing for the rest of my day, the stuff I actually spend most of my time on. A lot changed in 2026: I started my first job out of school, I built a couple of tools that now live on my desk, and I switched up my Linux setup.

I'm also writing this from India, so my setup looks a little different right now. I'll cover the desk back home first, then what I brought with me for the trip.

## The Desk

![My desk, with Simba checking in](/images/setup-2026/desk.jpg)

### Keyboard and Mouse - ZSA Voyager and Logitech MX Master 2S

I'll keep this one short. The Voyager is the thing I love most on my desk, and the MX Master 2S sits right next to it. That's pretty much it, the two things my hands are on all day. (Simba wanted to be in this picture, so he is.)

## The Main Machine - 2017 MacBook Pro 15" on Arch

![My MacBook Pro running impasto](/images/setup-2026/laptop-impasto.jpg)

My 2017 MacBook Pro is still my main device, and it runs Arch with Hyprland and fish as my shell. It's still my daily driver, but I can tell it's getting close to time for a new one.

The big change this year was moving off end-4's dotfiles and onto impasto in November. I'd been on end-4 for a while and wanted to try something new, and impasto looked too good not to try. I kept my end-4 backups around in case I wanted to roll back, but so far I haven't.

## Tools I Built

### beacon - A Status Light for Claude Code

![beacon on GitHub](/images/setup-2026/beacon-repo.png)

I have a Govee Strip Light S (H612F) at my desk at work, and I wanted it to tell me what Claude Code was doing without me having to look at the terminal: orange while it's working, green when it's ready. So I built [beacon](https://github.com/adnair2024/beacon), a Go TUI with Bubble Tea and Lip Gloss that drives the light through Govee's cloud API.

It ended up doing more than that. It has three modes, `claude`, `pomo` for a pomodoro timer, and `schedule` for lighting across the workday, and it runs on both Linux and Windows.

### temp.nvim - Templates in Neovim

![temp.nvim on GitHub](/images/setup-2026/temp-nvim-repo.png)

I wrote a [whole post about temp.nvim](https://adnr.me/blog/post/temp-nvim.html) back in September, so I won't repeat it here. It's a small, zero-dependency plugin that drops templates and frontmatter into a buffer with `:Temp`. You can find it [on GitHub](https://github.com/adnair2024/temp.nvim).

## Pocket Carry

![AirPods Max](/images/setup-2026/airpods-max.jpg)

### Phone - iPhone 15 Pro

I use my phone a lot, and the 15 Pro is still plenty for me. I don't really see a newer iPhone as a meaningful upgrade, and honestly I think it's the nicest-looking iPhone, so I'm planning on keeping it for a long time.

### Watch - Apple Watch SE

![Apple Watch SE](/images/setup-2026/apple-watch.jpg)

It works great, and I'm trying to get more use out of it this year.

### Headphones - AirPods Max (USB-C)

I wear these every day without thinking about it. I went with the USB-C version on purpose, because almost everything I own is USB-C now and I didn't want Lightning back in my bag.

## Reading - Kindle Paperwhite Signature Edition (5th Gen) and iPad Pro 11"

![Kindle on my desk](/images/setup-2026/kindle.jpg)

The Kindle is a newer addition to my EDC. I load it with fanfic using Calibre and FanFicFare.

The iPad Pro 11" (2021) with the Apple Pencil rounds it out for anything that wants a bigger screen.

## Travel EDC - India Edition

![My travel EDC](/images/setup-2026/travel-edc.jpg)

This is everything I brought for the trip: the iPad Pro with the Pencil, my Anker power bank, my iPhone, and my Kindle.

The Anker power bank is the hero of this kit. It has the USB-C cable built in, and since everything else I carry is USB-C, it charges all of it. I recharge my phone more than once a day, so this thing has been carrying me.

For a watch on this trip I'm wearing my Cartier Tank Medium, since I don't have to charge it.

## Play - Modded 3DS XL

![My 3DS XL running Volt White](/images/setup-2026/3ds-volt-white.jpg)

This year I modded my 3DS XL and put a 64GB SD card in it for more room. I play GBA games on it through open_agb_firm. I finished Pokémon Unbound, and now I'm on Volt White.

## Coming Soon - The Homelab

My old 2012 MacBook Pro is running Ubuntu and is slowly turning into a homelab I'm calling [cove](https://github.com/adnair2024/cove). The plan is to keep it on 24/7 on my tailnet and run Jellyfin and Navidrome on it, all controlled from a TUI I can SSH into from anything I own. It isn't done yet, so it gets a proper write-up once it is.

## Conclusion

If I had to pick a favorite thing from this year, it's a tie between the Anker power bank and the AirPods Max. One keeps everything alive and the other I use every single day.

As for what's next, I'll need a new laptop at some point, and I'm still deciding what that looks like.

Last year I said the physical stuff is what makes my routine feel intentional. This year it's the same idea, just with more of my day in it. Most of what's here I either use every day or built myself, and I'm looking forward to seeing what changes by next December.

## Product Links

- [ZSA Voyager](https://www.zsa.io/voyager)
- [Logitech MX Master 2S](https://www.logitech.com/en-us/shop/o/mx-master-2s)
- [Anker Laptop Power Bank (25K, 165W)](https://www.anker.com/products/a1695-anker-power-bank-25000mah-165w)
- [AirPods Max (USB-C)](https://support.apple.com/121205)
- [Kindle Paperwhite Signature Edition (5th Gen)](https://www.amazon.com/clp/B08B495319)
- [beacon](https://github.com/adnair2024/beacon)
- [temp.nvim](https://github.com/adnair2024/temp.nvim)
