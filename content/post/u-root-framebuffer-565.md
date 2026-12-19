+++
date = '2026-12-19T00:30:00-06:00'
draft = false
title = 'Teaching u-root to draw on 16-bit screens'
type = 'post'
tags = ['coding', 'open-source', 'go', 'linux']
categories = ['Coding']
+++

##  Intro
This is the second fix in my open-source rotation. After dulwich I wanted
something in Go, and [u-root](https://github.com/u-root/u-root) was on my list
of fuzz-tested projects. u-root is a set of Linux userland tools written in
Go, built to live inside a tiny initramfs. It's what a lot of LinuxBoot
firmware runs, so it has to fit on small flash chips and run on all kinds of
boards.

The issue I picked was [#2263](https://github.com/u-root/u-root/issues/2263):
`pkg/fb` only supports 32-bit color, and a lot of embedded displays use a
16-bit format called 565.

##  The problem
`pkg/fb` is the small package u-root uses to draw a PNG straight onto
`/dev/fb0`. The `fbsplash` command uses it to put an image (a gopher, by
default) on the screen. The drawing loop looked like this:

```go
r, g, b, a := img.At(x, y).RGBA()
offset := bpp * ((posy+y)*stride + posx + x)
// framebuffer is BGR(A)
buf[offset+0] = byte(b)
buf[offset+1] = byte(g)
buf[offset+2] = byte(r)
if bpp >= 4 {
	buf[offset+3] = byte(a)
}
```

That's fine when every pixel is 4 bytes (blue, green, red, alpha). On a 16-bit
framebuffer each pixel is only 2 bytes, but this still writes 3 bytes into
each one. Every pixel stomps on part of the next one, so you get noise instead
of a gopher. An image that reaches the very last pixel even tries to write past
the end of the buffer, which in Go means a panic.

##  What is 565?
565 squeezes a whole pixel into 16 bits: 5 bits of red, 6 of green and 5 of
blue. Green gets the extra bit because our eyes are the most sensitive to it.

| Bits | 15-11 | 10-5 | 4-0 |
| --- | --- | --- | --- |
| BGR565 (the usual one) | red | green | blue |
| RGB565 | blue | green | red |

The naming here is honestly confusing. OpenCV (and gocv, which the issue
pointed to) calls the first layout BGR565, while the kernel's DRM headers call
the exact same thing RGB565, because they read the bits from the other end. I
went with the OpenCV names since that's what the issue used, and wrote down
which bits go where in the code so nobody has to guess.

##  The fix
The nice part is that the kernel already tells you the layout. When you open a
framebuffer, `FBIOGET_VSCREENINFO` fills in a struct with the bits per pixel
and a bitfield for each color: where it starts and how many bits it gets. The
Go framebuffer library u-root uses already reads that struct; `pkg/fb` just
never looked at the color fields.

So I made the 16-bit path use them. Each color channel from Go's `image`
package is a 16-bit value, so packing it is a shift down to the field's width
and a shift up to its position:

```go
func pack(v uint32, bf bitfield) uint16 {
	if bf.length == 0 || bf.length > 16 {
		return 0
	}
	return uint16((v >> (16 - bf.length)) << bf.offset)
}
```

Then a pixel is just the three packed channels OR'd together and written as
two bytes:

```go
if f.bpp == 2 {
	v := pack(r, f.red) | pack(g, f.green) | pack(b, f.blue)
	binary.NativeEndian.PutUint16(buf[offset:], v)
	return
}
```

`NativeEndian` is there because framebuffer memory uses the CPU's byte order,
not a fixed one. A few other decisions I made along the way:

-   **Aim:** don't change anything for 32-bit screens.
    **Logic:** only 16-bit framebuffers look at the bitfields. 24- and 32-bit
    output still uses the exact same byte order as before.
-   **Aim:** don't break anyone calling the package.
    **Logic:** `DrawOnBufAt` and `DrawScaledOnBufAt` keep their signatures. If
    all you pass is `bpp = 2`, you get BGR565, since that's what most drivers
    report.
-   **Aim:** handle drivers that don't fill in the bitfields.
    **Logic:** if any of them is empty, fall back to BGR565 instead of drawing
    black.

Because it reads the real offsets and lengths, RGB565 works too, without a
special case for it.

##  Testing it
The package had no tests before this, so I added some. The 16-bit ones use
colors where you can work out the answer by hand:

| Color | BGR565 | RGB565 |
| --- | --- | --- |
| red | `0xf800` | `0x001f` |
| green | `0x07e0` | `0x07e0` |
| blue | `0x001f` | `0xf800` |
| white | `0xffff` | `0xffff` |
| gray (`0x80`) | `0x8410` | `0x8410` |

There are also tests for drawing at an offset, the scaled drawing path, and
picking the layout from the screen info. To make sure 32-bit really didn't
change, I copied the old drawing functions into a scratch test and compared
their output with the new ones on a few hundred random images, at 3 and 4
bytes per pixel. They matched byte for byte. `go vet` and `staticcheck` are
clean, and `fbsplash` still builds for amd64, arm and arm64.

##  Wrapping up
The change ended up being about 100 lines in `fb.go` (a good chunk of that is
comments) and about 170 lines of tests, and it was mostly about reading: figuring out what the kernel already reports and what the Go library
already exposes. The thing I'll remember is the BGR/RGB naming mess. Two
sources can use opposite names for the same bits, so writing down the actual
bit positions is the only way to be sure. The change is going upstream as a
pull request, and I'll update this post with how it goes.
