+++
date = '2026-12-19T00:15:00-06:00'
draft = false
title = 'Ireland, negative DST, and a backwards tzlocal() in dateutil'
type = 'post'
tags = ['coding', 'open-source', 'python', 'timezones']
categories = ['Coding']
+++

##  Intro
Next up in my open-source run is [dateutil](https://github.com/dateutil/dateutil).
If you've written Python that deals with dates, you've probably imported it at
some point, even if only because something else pulled it in. It's also fuzz
tested, which is the bar I set for picking projects.

The issue I picked first was [#1048](https://github.com/dateutil/dateutil/issues/1048):
`datetime_ambiguous()` saying `False` for the hour that repeats when Ireland
turns its clocks back. Before writing anything I ran the reproducer from the
issue on the current `master`, and it printed `True`. A rewrite of dateutil's
`tzfile` class earlier this year (a backport of the standard library's
`zoneinfo` logic) had already fixed it, and the issue just never got closed.

So I went looking at its neighbours, and found [#1009](https://github.com/dateutil/dateutil/issues/1009):
`tzlocal()` gives the wrong time zone in Ireland. That one still reproduces.

##  The problem: Ireland's DST is "backwards"
This one surprised me. In the IANA time zone data, Irish Standard Time (IST,
UTC+1) is the *standard* time for Ireland, and winter GMT is treated as
"daylight saving time" with a save of **minus** one hour. Legally that's how
Ireland defines it, so the database does the same thing. London and Dublin
have the exact same clocks, but the DST flag is flipped:

| Date | Europe/London | Europe/Dublin |
| --- | --- | --- |
| January | GMT, `isdst=0` | GMT, `isdst=1` |
| July | BST (+1), `isdst=1` | IST (+1), `isdst=0` |

Some systems ship the data in a "rearguard" format that turns this back into a
normal positive DST, which is why plenty of people never hit the bug. If your
system uses the main format, you can see it with a POSIX `TZ` string:

```bash
TZ="IST-1GMT0,M10.5.0,M3.5.0/1" python -c "
from datetime import datetime
from dateutil import tz
print(datetime(2020, 2, 29, 19, tzinfo=tz.tzlocal()).tzname())"
# IST   (it's February, this should be GMT)
```

##  Technical deep-dive
`tzlocal()` is built on top of Python's `time` module. It takes the standard
offset from `time.timezone`, the DST offset from `time.altzone`, and then asks
`time.localtime()` whether a given moment has `tm_isdst` set.

The catch is that Python's `time` module computes `timezone` and `altzone` by
looking at January and July and treating the lower offset as standard. For
Dublin that gives `timezone = 0` (GMT) and `altzone = -3600` (IST), which is
the "normal" way around. But the C library still reports `tm_isdst=1` in
winter, because that's what the data says. So `tzlocal()` saw the DST flag in
February and handed back the IST offset, and did the opposite in summer.

- **Aim:** make `tzlocal()` give the right offset and name in zones with
  negative DST, without changing anything for every other zone.
- **Logic:** check one date in January and one in July. If the date flagged as
  DST is actually sitting at the *standard* offset, the flag is inverted for
  this zone, so remember that and flip it.

The detection runs once when the `tzlocal()` object is created:

```python
@staticmethod
def _detect_flipped_isdst():
    year = time.localtime().tm_year
    for month in (1, 7):
        lt = time.localtime(calendar.timegm((year, month, 15, 12, 0, 0)))
        if lt.tm_isdst > 0:
            gmtoff = getattr(lt, "tm_gmtoff", None)
            return gmtoff is not None and gmtoff == -time.timezone

    return False
```

And the one place that reads the flag just XORs it:

```python
def _naive_is_dst(self, dt):
    timestamp = _datetime_to_timestamp(dt)
    isdst = time.localtime(timestamp + time.timezone).tm_isdst > 0
    return isdst != self._isdst_flipped
```

I liked this approach because everything else in `tzlocal()` (the ambiguity
check, `fold` handling, the names) already works for a normal positive DST
zone. Once the flag means what the rest of the class expects, all of that
just works for Dublin too, and nothing changes for zones where the flag was
already right.

##  Testing it
The tests use the same trick as the reproducer: set `TZ` to Dublin's POSIX
rule so they don't depend on which tz data the CI machine has.

1.  **Offsets and names:** February is GMT at +00:00 and July is IST at +01:00.
2.  **The repeated hour:** 01:30 on 2018-10-28 is ambiguous; `fold=0` is IST
    and `fold=1` is GMT.
3.  **Dublin vs London:** I walk every hour of 2018, with both `fold` values,
    and check that `tzlocal()` gives the same offsets and ambiguity answers for
    Dublin's rule and London's. The only hour I skip is 01:00 on 2018-03-25,
    which doesn't exist in either zone.

All of these fail on `master` and pass with the fix, and the rest of the test
suite gives the same results before and after.

##  Wrapping up
The thing I'll remember from this one is that the first issue I picked was
already fixed, and I only found that out because I ran it before touching
anything. That's now step one for me. I also didn't know negative DST was a
thing, and it's a nice example of how "the data is correct" and "the code is
correct" can both be true and still give you a wrong answer when they make
different assumptions. The fix is up for review as
[pull request #1720](https://github.com/dateutil/dateutil/pull/1720), and I'll
update this post with how it goes.
