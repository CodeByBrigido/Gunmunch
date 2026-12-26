# Google Play listing

## The mural

`screenshots/<code>/` has `feature-graphic.png` (1024 x 500) and eight phone pictures (1080 x 1920) cut out of one wide
mural, so upload them in order: what leaves one picture enters the next. In languages written from right to left the mural
is mirrored, because the store page runs that way too.

`node tools/mural/cut.mjs` draws the mural again in every language (`node tools/mural/cut.mjs pt,ja` only some of
them). It needs Playwright. The words are in `tools/mural/captions.ts`; they were not reviewed by native speakers.
