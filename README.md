# Asli Nakli

A desi take on the Undercover party game. One phone is passed around, everyone gets a secret word, and the group tries to find the imposters and Mr. White.

- `site/` is the built static site that Vercel serves at aslinakli.fun.
- `src/` holds the page template, the word pack and the build scripts.

To rebuild after changing the template or the words:

```
cd src
python3 build.py template.html ../dist https://aslinakli.fun
python3 make_assets.py ../dist/site
cp ../dist/site/* ../site/
```

`build.py` refuses to build if any word is repeated or if a guess for one word of a pair could be accepted for the other.
