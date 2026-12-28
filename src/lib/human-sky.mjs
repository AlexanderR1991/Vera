import {catalogue, direction, separation} from "./giza-sky.mjs";

// A fixed hypothesis, one epoch per comparison. Use the same sidereal
// phase for all stars in the last column. Do not select the closest stars.
export function compareSky(bce, north=32.6) {
  const stars=catalogue(bce,4);
  return [[26727,45,180],[68756,north,0],[32349,39.6078,180],[72607,39.12,0]]
    .map(([hip,slope,azimuth])=>{
      const star=stars.find(s=>s.hip===hip);
      const dec=direction(slope,azimuth);
      return {star:star.label,slope,peak:star.peak,minimum:Math.abs(star.dec-dec),
        whenAlnitak:separation(star,dec,0)};
    });
}
