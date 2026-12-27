import test from "node:test";
import assert from "node:assert/strict";
import {calendar, latitudes, point, dayAt, hours, ray, yearRing, reading, declination} from "../src/lib/daylight.mjs";

test("the issue date selects an entire calendar year including leap days", () => {
  assert.equal(calendar("2026-12-31").index,364);
  assert.equal(calendar("2028-02-29").index,59);
  assert.equal(calendar("2028-12-31").days,366);
  assert.equal(calendar("2100-03-01").months[2],59);
  assert.throws(() => calendar("2026-02-29"),RangeError);
  assert.throws(() => hours(90,0,365),RangeError);
  assert.throws(() => hours(52,365,365),RangeError);
});

test("phase and seasonal extremes match northern and southern seasons", () => {
  const winter=calendar("2026-12-21"), summer=calendar("2026-06-21");
  const view=(lat,c)=>reading(lat,c.index,c,"de");
  assert.equal(view(69,winter).name,"Polarnacht");
  assert.equal(view(69,summer).name,"Polartag");
  assert.equal(view(-69,winter).duration,"24 h 00 min");
  assert.equal(view(-69,summer).duration,"0 h 00 min");
  assert.equal(view(0,summer).duration,"12 h 00 min");
  assert.ok(Math.abs(declination(summer.index,365)*180/Math.PI-23.44)<.1);
  assert.ok(Math.abs(declination(winter.index,365)*180/Math.PI+23.44)<.1);
  assert.ok(Math.abs(hours(52,summer.index,365)-16.5)<.05);
});

test("one marker per day, constant equator, mirrored daylight and reliable picking", () => {
  for (const days of [365,366]) {
    for (const lat of latitudes) {
      const ring=yearRing(lat,days);
      assert.equal(ring.dots.split("M").length-1,days);
      assert.ok(!/NaN|Infinity/.test(ring.dots+ring.lines));
      for (let d=0; d<days; d++) {
        const {duration,tip}=ray(lat,d,days);
        assert.equal(dayAt(...tip,days),d);
        assert.ok(Math.abs(Math.hypot(...tip)-100-5*duration)<.008);
        assert.ok(Math.abs(duration+hours(-lat,d,days)-24)<1e-10);
        if (!lat) assert.equal(duration,12);
      }
    }
    assert.equal(dayAt(...point(0,days,160),days),0);
    assert.equal(dayAt(-.01,-130,days),0);
  }
});

test("independent minute sampling of the solar altitude agrees within one minute", () => {
  const days=365;
  const sun=Array.from({length:1440},(_,i)=>Math.cos(2*Math.PI*((i+.5)/1440-.5)));
  for (const lat of latitudes) {
    const phi=lat*Math.PI/180;
    for (let day=0; day<days; day++) {
      const dec=declination(day,days);
      const a=Math.sin(phi)*Math.sin(dec), b=Math.cos(phi)*Math.cos(dec);
      let count=0;
      for (const c of sun) if (a+b*c>0) count++;
      assert.ok(Math.abs(hours(lat,day,days)*60-count)<=1.000001);
    }
  }
});
