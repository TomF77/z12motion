# Z12 master motion review import

[Issue #13](https://github.com/TomF77/z12-wales/issues/13) · [Master review PR](https://github.com/TomF77/z12-wales/pull/14) · [Master ZIP](https://chatgpt.com/library?file_id=libfile_5188e44784f48191a837683b021e93bd&account_id=personal)

SHA-256: `5681fe616a14dbb453137d5146427f153a6f7ca77807cceae8ce853936a202fc`. The ZIP contains 147 files. Clean extraction, manifest and checksum checks passed. Seven silent MP4s played through. A separate, same-host source rebuild matched 126 generated files byte for byte.

Treat the pack's seven MP4s as silent source clips. The vertical 1080×1920 and landscape 1920×1080 variants are H.264/yuv420p, 30 fps. Use 9:16 clips in the generic vertical timeline, with the matching alpha lower-third or 150px watermark as an image overlay. Keep core vertical content within x100–980, y270–1250. Branding card and reveal clips are 3s, the end screens are 5s, and the 16:9 sting is 2s. A solid wipe at about 0.8–1.03s provides a cut point in the sting.

Inspect `remotion/Root.tsx` and `DynamicComposition.tsx` when testing brand inputs in the editor. The production review verified the clips independently of this application's existing preview issue. Separately run a local import, overlay, scrub and export check before approving use in the editor. Register and test a 16:9 review composition before claiming native landscape support. No composition, preview, or deployment changes are included in this documentation.
