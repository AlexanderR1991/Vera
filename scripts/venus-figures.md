# From Giza to Venus · reading the exhibit

The archaeology route at `/Vera/{de,en}/open-source-forschung/archaeologie/#venus` opens an independent, AI-assisted interpretation of public data. It is not a NASA project. `#venus-probe` compares two local patterns to their controls. `#venus-hubble` covers the limits of an optical follow-up. The existing Giza experiment and R24 remain accessible below it.

## Reproducing the view

Use Node 22, dependencies from this repository's lockfile and an adjacent checkout of [VENUS at c22b4e9](https://github.com/AlexanderR1991/VENUS/tree/c22b4e96ac159dbec87fbbcee3e98766bd3a592a). From the Vera root run

```sh
npm ci --ignore-scripts --no-audit --no-fund
node scripts/venus-figures.mjs ../VENUS
node --test tests/venus-study.test.mjs tests/human-computer.test.mjs
```

The script verifies the local FMAP grids against the source metadata. It builds nine WebP illustrations and a compact snapshot. It uses an orthographic C3 overview centred on 26° N, 10° E, north up. Colour and illumination are illustrative. Missing areas are dark blue. FMAP brightness is stretched for display, with zero preserved, and widths are adjusted for latitude. Measure against the [source raster files and protocol](https://github.com/AlexanderR1991/VENUS/tree/c22b4e96ac159dbec87fbbcee3e98766bd3a592a/research), never against an illustration.

The nine crop positions are row-major offsets of 0, 32 or 64 pixels in each direction. The selected rectangle spans 320 of 384 nominal grid steps. Arrows mark a single shift, measured clockwise from grid north, with a nominal step of 75 m. They do not trace an edge. Values come from `stability.json`, with four decimal places. Sign checks in this view reproduce the two published counts and are tested against the snapshot. Control flags come from the original filter in `holdout.json` and `east-west/results.json`. A missing field is excluded from the denominator. The shape test uses separate masks and thresholds.

The [separate Giza plan experiment](https://github.com/AlexanderR1991/VENUS/blob/ce2e28112fff9e74ec53e8e9b0b990739667deab/research/giza.md) uses square footprints. Its illustration follows the source SVG, including the 46.62° rotation, relative sizes, centre displacements and reflection. That experiment is separate from the direction-pair study and contributes no fields to its count.

## Credit and limits

- Magellan radar data from NASA/JPL via USGS. [C3](https://astrogeology.usgs.gov/search/map/venus_magellan_global_c3_mdir_mosaic_2025m) and [FMAP](https://astrogeology.usgs.gov/search/map/venus_magellan_sar_fmap_left_look_global_mosaic_75m).
- The separate [Hubble UV image](https://science.nasa.gov/photojournal/venus-cloud-tops-viewed-by-hubble/) is credited to L. Esposito (University of Colorado, Boulder) and NASA. The [NASA display image](https://assets.science.nasa.gov/dynamicimage/assets/science/psd/solar/2023/09/o/opo9516g.jpg) was saved as PNG. It depicts clouds, not surface features.
- The [Cycle 35 observing rules](https://hst-docs.stsci.edu/hsp/hubble-space-telescope-call-for-proposals-for-cycle-35/hst-proposal-types-and-categories/hst-observations-needing-special-requirements) concern the present operating mode. Recheck them when the rules or operating mode change.
- The story describes how a drawing suggested a question. The drawing is not measurement data. The two locations were chosen in an exploratory search. Absence of the pair in neighbouring areas does not establish a planet-wide frequency, a date or an origin.
