import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import test from "node:test";
import {runInNewContext} from "node:vm";

const client = readFileSync(new URL("../src/client/site.js", import.meta.url), "utf8");
const now = 5_000;

function mount(trendRanks = {}) {
 const node = () => ({hidden: false, attributes: new Map(), listeners: new Map(),
  addEventListener(type, handle) { this.listeners.set(type, handle); },
  emit(type) { this.listeners.get(type)?.(); },
  setAttribute(name, value) { this.attributes.set(name, value); },
  getAttribute(name) { return this.attributes.get(name) ?? null; },
  toggleAttribute(name, on) { if (on) this.attributes.set(name, ""); else this.attributes.delete(name); },
 });
 const board = node(), search = node(), topics = node(), counter = node();
 const actions = node(), more = node(), empty = node(), reset = node();
 const all = node(), world = node();
 all.dataset = {boardTopicFilter: "all"}; world.dataset = {boardTopicFilter: "world"};
 topics.querySelectorAll = () => [all, world];
 actions.querySelector = () => more;
 empty.querySelector = () => reset;
 search.value = "";
 search.closest = () => node();
 search.focus = () => {};
 let focused;
 const cards = new Map(Array.from({length: 12}, (_, id) => {
  const card = node();
  card.id = id;
  card.badge = {id: `trend-${id}`, hidden: true};
  card.setAttribute("aria-describedby", `description-${id}`);
  card.dataset = {boardTopic: id < 8 ? "everyday" : "world", boardKeywords: `card-${id} example`};
  if (Object.hasOwn(trendRanks, id)) {
   const [rank, expires = now + 1] = trendRanks[id];
   card.dataset.boardTrendRank = String(rank);
   card.dataset.boardTrendExpires = String(expires);
  }
  card.querySelector = () => card.badge;
  card.focus = () => { focused = id; };
  card.after = (...moved) => {
   children = children.filter(child => !moved.includes(child));
   children.splice(children.indexOf(card) + 1, 0, ...moved);
  };
  return [id, card];
 }));
 let children = [...cards.values()];
 board.querySelectorAll = selector => {
  if (selector === "[data-board-card]") return children;
  if (selector === "[data-board-trend-rank]") return children.filter(card => card.dataset.boardTrendRank);
  throw new Error(`Unexpected board selector ${selector}`);
 };
 board.prepend = (...moved) => { children = [...moved, ...children.filter(c => !moved.includes(c))]; };
 const queries = new Map([["grid", board], ["filter", search], ["topics", topics],
  ["counter", counter], ["actions", actions], ["empty", empty]].map(([key, value]) => [`[data-board-${key}]`, value]));
 const document = {documentElement: {lang: "de", classList: {add() {}}},
  querySelectorAll: () => [], querySelector: key => queries.get(key) ?? null};
 runInNewContext(client, {document, Date: {now: () => now}});
 return {cards, board, search, world, more, actions, counter, focused: () => focused,
  order: () => children.map(card => card.id), shown: () => children.filter(card => !card.hidden).map(card => card.id)};
}

test("the first three editorial cards stay put and at most two eligible trends move up", () => {
 const fixture = mount({1: [1], 10: [2], 7: [3], 8: [4], 11: [0, now], 9: [0, NaN]});
 assert.deepEqual(fixture.order(), [0, 1, 2, 10, 7, 3, 4, 5, 6, 8, 9, 11]);
 assert.deepEqual(fixture.shown(), [0, 1, 2, 10, 7, 3, 4, 5, 6]);
 assert.equal(new Set(fixture.order()).size, fixture.cards.size);
 for (const id of [1, 7, 8, 10]) {
  assert.equal(fixture.cards.get(id).badge.hidden, false);
  assert.equal(fixture.cards.get(id).getAttribute("aria-describedby"), `description-${id} trend-${id}`);
 }
 for (const id of [9, 11]) assert.equal(fixture.cards.get(id).badge.hidden, true);
});

test("zero and one eligible external trend preserve the rest of the editorial order", () => {
 const editorial = Array.from({length: 12}, (_, id) => id);
 assert.deepEqual(mount().order(), editorial);
 assert.deepEqual(mount({2: [1]}).order(), editorial);
 assert.deepEqual(mount({10: [1]}).order(), [0, 1, 2, 10, 3, 4, 5, 6, 7, 8, 9, 11]);
 assert.deepEqual(mount({3: [1], 10: [2]}).order(), [0, 1, 2, 3, 10, 4, 5, 6, 7, 8, 9, 11]);
});

test("unpromoted cards remain available through both filters, search and pagination", () => {
 const fixture = mount({10: [1], 7: [2], 8: [3]});
 assert.equal(fixture.counter.textContent, "9 von 12 Fragen");
 fixture.more.emit("click");
 assert.equal(fixture.focused(), 8);
 assert.deepEqual(fixture.shown(), fixture.order());
 assert.equal(fixture.actions.hidden, true);
 fixture.world.emit("click");
 assert.deepEqual(fixture.shown(), [10, 8, 9, 11]);
 assert.equal(fixture.board.attributes.has("data-board-overview"), false);
 fixture.search.value = "card-8";
 fixture.search.emit("input");
 assert.deepEqual(fixture.shown(), [8]);
});
