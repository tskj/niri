# niri-superellipse (Arch package)

Builds this fork's `superellipse` branch as an Arch package that replaces `niri`.

```sh
cd pkg
makepkg -si
```

Then set the exponent in `~/.config/niri/config.kdl` (2 = normal circular corners, higher = more squircle):

```kdl
corner-exponent 4

window-rule {
    geometry-corner-radius 18
    clip-to-geometry true
}
```

See `docs/wiki/Configuration:-Miscellaneous.md` for details.
