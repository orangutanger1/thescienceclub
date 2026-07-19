# Font licenses

Both fonts were obtained via the fallback path described in the Task 2 brief:
cdnfonts (https://fonts.cdnfonts.com) only serves `.woff` files for these two
families (no `.woff2` URLs present in their generated CSS), so
`scripts/fetch-fonts.mjs` finds no matches. Fonts were sourced from their
official/original distributions instead and converted from `.ttf` to
`.woff2` locally with `npx ttf2woff2`.

## Open Sauce One (weights 400/500/700)

- Source: official GitHub repository, https://github.com/marcologous/Open-Sauce-Fonts
  (`fonts/ttf/OpenSauceOne-Regular.ttf`, `OpenSauceOne-Medium.ttf`, `OpenSauceOne-Bold.ttf`)
- Designer: Alfredo Marco Pradil, for Creative Sauce.
- License: SIL Open Font License, Version 1.1 (full text at
  https://github.com/marcologous/Open-Sauce-Fonts/blob/master/Open%20Sauce%20One%20OFL.txt).
  Copyright (c) 2020 The Open Sauce One Authors.
- Web embedding: explicitly permitted. OFL 1.1 permission clause: "Permission
  is hereby granted, free of charge, to any person obtaining a copy of the
  Font Software, to use, study, copy, merge, embed, modify, redistribute,
  and sell modified and unmodified copies of the Font Software..."
  (condition: the font itself may not be sold standalone; that does not
  restrict use as a webfont on this site).

## Conversion

```
npx ttf2woff2 < OpenSauceOne-Regular.ttf > app/fonts/OpenSauceOne-Regular.woff2
npx ttf2woff2 < OpenSauceOne-Medium.ttf  > app/fonts/OpenSauceOne-Medium.woff2
npx ttf2woff2 < OpenSauceOne-Bold.ttf    > app/fonts/OpenSauceOne-Bold.woff2
```

All three resulting files were verified with `file app/fonts/*.woff2`, which
reports "Web Open Font Format (Version 2)" for each.
