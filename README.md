# Thrill City 2027

The launch campaign: websites, ticket pages, flyers, social, films, pictures, 3D scenes and brand. Live at https://n333k0.github.io/thrill-city/

Internal preview. Nothing here is announced: the date, venue, lineup and prices are placeholders.

- `CLAUDE.md`: working rules and the map of the folders. `design.md`: history. `brand/BRIEF.md`: the brand.
- Plain HTML, CSS and JavaScript, nothing to build. Serve the folder above this one, because some pages use `/thrill-city/` addresses: `cd .. && python3 -m http.server 8766`, then open http://localhost:8766/thrill-city/
- Pages stops at 1 GB. New films go in `n333k0/thrill-city-site-films`, not here. Pictures under 600 KB, no raw renders.
