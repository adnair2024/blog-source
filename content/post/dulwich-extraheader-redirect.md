+++
date = '2026-12-20T00:05:00-06:00'
draft = false
title = 'A header that followed redirects it should not have in dulwich'
type = 'post'
tags = ['coding', 'open-source', 'python', 'security', 'git']
categories = ['Coding']
+++

##  Intro
Back to [dulwich](https://github.com/jelmer/dulwich) for this one. It's the
pure Python Git implementation I did my first fix for, and the issue I picked
this time is a small security one, which is the kind of thing I want to get
better at anyway.

The issue is [#2633](https://github.com/jelmer/dulwich/issues/2633), filed by
the maintainer himself: a header you set with `http.<url>.extraHeader` gets sent
to URLs it was never configured for, as soon as the server answers with a
redirect.

##  The problem
Git lets you attach extra HTTP headers to requests, and you can scope them to a
URL. A common use is a token for one private host:

```ini
[http "https://git.example.com/team/repo.git"]
    extraHeader = X-Private-Token: secret
```

The point of the URL in that section is that the token only goes to that repo.
Dulwich picked the matching headers once, for the remote's base URL, and stored
them as default headers on the urllib3 pool manager. Every request made through
that pool manager got them, including:

- the requests urllib3 made by itself while following a redirect
- the follow-up requests dulwich made after it switched to the redirected URL

urllib3 does strip a few headers on redirect, but only `Authorization`,
`Proxy-Authorization` and `Cookie`, and only when the host changes. So:

| Redirect goes to | Before the fix |
| --- | --- |
| another path on the same host | every scoped header is sent, `Authorization` too |
| another host | every scoped header except those three is sent |

So a server could redirect you somewhere else and collect your token.

##  Technical deep-dive
I first reproduced it with two tiny local HTTP servers. The first one answers
`info/refs` with a `301` to a different path (or to the second server), and both
record the headers they receive. On `master` the `X-Private-Token` header showed
up on the redirected requests every time.

- **Aim:** a scoped `extraHeader` only goes to URLs its section matches, on
  every request, including ones that came from a redirect.
- **Logic:** stop letting urllib3 follow redirects, follow them in dulwich
  instead, and work out the extra headers for each request from the URL that
  request is actually going to.

The header parsing already lived in `default_urllib3_manager()`, so I pulled it
out into a helper that takes a URL and returns the headers for it. Then the
HTTP client builds the headers per request:

```python
def _request_headers(self, url, headers):
    req_headers = {
        name: value
        for name, value in self.pool_manager.headers.items()
        if name.lower() not in self._scoped_header_names
    }
    if self._apply_scoped_headers and self.config is not None:
        req_headers.update(_http_extra_headers(self.config, url, warn=False))
    ...
```

It drops the headers the pool manager picked up for the base URL and adds back
whatever matches *this* URL. Then the request loop passes `redirect=False` to
urllib3 and handles the `Location` itself, so every hop goes back through
`_request_headers()`:

```python
for _ in range(_MAX_HTTP_REDIRECTS + 1):
    resp = self.pool_manager.request(
        method, request_url,
        headers=self._request_headers(request_url, headers),
        redirect=False, ...
    )
    location = resp.get_redirect_location()
    if not location:
        break
    ...
    request_url = urljoin(request_url, location)
```

I capped it at 20 redirects because that's what C Git tells curl to use. A
couple of things fell out of following redirects by hand:

- A `303` turns a POST into a GET, the same as urllib3 did.
- A POST with a streamed body can't be sent twice, so if one of those gets
  redirected it now fails with a clear error instead of quietly sending an
  empty body.

##  Testing it
The new tests run against the two local servers, so they don't need the
internet:

1.  **Within scope:** the token goes to the repo it's configured for.
2.  **Same host, other path:** the redirected request and the follow-up POST
    don't carry it.
3.  **Other host:** same thing, on the second server.
4.  **Plain `[http]` headers:** a header with no URL still goes everywhere.
5.  **Scoped to the target:** a header configured for the redirect target is
    sent there.
6.  **Redirect loop:** gives up with a clear error.

The second, third, fifth and sixth fail on `master` (the sixth only because
the error used to come from urllib3), and everything passes with the fix. The rest of the test
suite gives the same results before and after, including the tests that run
against real `git http-backend`.

##  Wrapping up
What I took from this one is that "scoped to a URL" only means something if
you check the scope on every request, not once at the start. Redirects are
exactly where that breaks, because the URL changes under you without your code
asking for it. The fix is up for review as
[pull request #2636](https://github.com/jelmer/dulwich/pull/2636), and I'll
update this post with how it goes.
