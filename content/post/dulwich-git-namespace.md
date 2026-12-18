+++
date = '2026-12-18T01:30:00-06:00'
draft = false
title = 'Teaching dulwich about GIT_NAMESPACE'
type = 'post'
tags = ['coding', 'open-source', 'git', 'python']
categories = ['Coding']
+++

##  Intro
I've been wanting to contribute to open source for a while now, and not just
throw stars at repos I like. My plan is to pick small, real issues in projects
that are fuzz tested (since I like the security side of things) and write up
what I did here. The first one is [dulwich](https://github.com/jelmer/dulwich),
a pure Python implementation of Git. If you've ever used a Python tool that
talks to Git repos without shelling out to `git`, there's a good chance dulwich
was underneath it.

The issue I picked was [#1809](https://github.com/jelmer/dulwich/issues/1809):
support `GIT_NAMESPACE` for ref isolation.

##  What is GIT_NAMESPACE?
I honestly didn't know this existed before this issue. Git lets you split the
refs of one repository into separate namespaces. If you set `GIT_NAMESPACE=foo`
on the server side, a client that fetches or pushes only sees the refs stored
under `refs/namespaces/foo/`, and it sees them with that prefix stripped off.
So `refs/namespaces/foo/refs/heads/main` shows up to the client as a plain
`refs/heads/main`.

| Stored on disk | What a client sees with `GIT_NAMESPACE=foo` |
| --- | --- |
| `refs/namespaces/foo/refs/heads/feature` | `refs/heads/feature` |
| `refs/namespaces/bar/refs/heads/feature` | hidden |
| `refs/heads/master` | hidden |

This is how hosting setups can serve a bunch of "repos" (forks, tenants, pull
request sandboxes) out of one object store without storing the same objects
over and over. The important detail is that real Git only applies this to the
transfer side; `upload-pack` (what runs when you fetch or clone) and
`receive-pack` (what runs when you push). Your everyday `git branch` doesn't
care about it.

##  What dulwich already had
The nice surprise was that most of the hard work was already done. Dulwich has
a `NamespacedRefsContainer` class that wraps a normal refs container, adds the
`refs/namespaces/<ns>/` prefix on the way in, strips it on the way out, and
filters out anything that isn't in the namespace. It even handles nested
namespaces (`foo/bar` becomes `refs/namespaces/foo/refs/namespaces/bar/`).
There was literally a TODO in `cli.py` pointing at the issue. Nothing was
actually using the class yet, so it just needed to be wired up.

##  The fix
Dulwich has three layers: the CLI, the porcelain (high level API) and the
plumbing. Their contributing guide is pretty clear that only the CLI should
read environment variables, so the porcelain and server code just take a
`namespace` argument, and the CLI is the one that reads `GIT_NAMESPACE`.

The server side was the smallest change. `FileSystemBackend` is what opens a
repository when a client connects, so I gave it an optional namespace and had
it wrap the repo's refs when one is set:

```python
def open_repository(self, path: str) -> BackendRepo:
    ...
    repo = Repo(abspath)
    if self.namespace is not None:
        repo.refs = NamespacedRefsContainer(repo.refs, self.namespace)
    return repo
```

Since everything in the upload and receive handlers goes through `repo.refs`
(advertising refs, updating them after a push, resolving symrefs), wrapping it
in one place means the handlers don't have to know namespaces exist at all.

Then `porcelain.upload_pack` and `porcelain.receive_pack` got a
`namespace` argument that gets passed into the backend, and the two CLI
commands read the environment variable:

```python
porcelain.upload_pack(
    parsed_args.gitdir, namespace=os.environ.get("GIT_NAMESPACE") or None
)
```

The `or None` is there so that an empty `GIT_NAMESPACE=` acts like it isn't
set, which matches what Git does.

##  Testing it
I added tests at each layer:

1.  **Backend:** a repo opened with a namespace only shows the namespaced refs,
    and writing a ref through it lands under `refs/namespaces/foo/`.
2.  **Porcelain:** `upload_pack` and `receive_pack` only advertise
    `refs/heads/feature`, not the global `master` or any raw
    `refs/namespaces/...` names.
3.  **CLI:** running `dulwich upload-pack` with `GIT_NAMESPACE=foo` set only
    advertises the namespaced ref, and without it everything shows up like
    before. I made sure this test actually fails without the fix.

The part I liked the most was checking it against real Git. I pointed a normal
`git clone` at dulwich using `--upload-pack`, and did the same with Git's own
`upload-pack`:

```bash
# serve through dulwich instead of git
cat > up.sh <<'SH'
#!/bin/sh
GIT_NAMESPACE=foo exec python3 -m dulwich upload-pack "$@"
SH
chmod +x up.sh
git clone --upload-pack=./up.sh file:///tmp/src clone
git -C clone branch -a
#   remotes/origin/feature
```

Both gave the exact same result: only `feature` came across, with the same
warning about HEAD. I did the same thing for pushing with `--receive-pack`, and
the pushed branch ended up at `refs/namespaces/foo/refs/heads/pushed` on the
server, which is exactly where it should be.

##  The HEAD question
The one thing I went back and forth on was HEAD. In real Git, HEAD is looked
up inside the namespace (`refs/namespaces/foo/HEAD`). Dulwich's wrapper treats
HEAD as shared across namespaces, and there's an existing test that says so on
purpose. Changing that would be a behavior change for anyone already using the
class, so I left it alone and kept this change about wiring. In practice the
shared HEAD still resolves through the namespace (if it points at
`refs/heads/main`, that's looked up as the namespaced `main`), so clones behave
the same as Git in the cases I tried. I mentioned it in the pull request in
case the maintainer wants it handled differently.

##  Wrapping up
The whole change ended up being around 25 lines of actual code and about 100
lines of tests. The biggest lesson for me was that the hard part of a
contribution like this isn't writing code; it's reading enough of the
project to figure out where the code should go and what rules the project
already has. Dulwich's layering rule (only the CLI touches the environment)
basically told me the design before I wrote anything. I've opened a pull
request, and I'll update this post with how it goes.
