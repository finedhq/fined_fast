// Every drawn scene a TA step can name with `view`.
import * as M1 from "./taViewsM1";
import * as M2 from "./taViewsM2";
import * as M3 from "./taViewsM3";

export const VIEWS = {
  lane: M1.Lane, flip: M1.FlipCard, handshake: M1.Handshake, ticket: M1.Ticket, ruler: M1.Ruler, paths: M1.Paths, coin: M1.Coin, grid100: M1.Grid100,
  wheel: M2.Wheel, assets: M2.Assets, calmwild: M2.CalmWild, pillars: M2.Pillars, ohlc: M2.Ohlc,
  table: M3.Table, thin: M3.Thin, buildbar: M3.BuildBar, rulers: M3.Rulers, b2c: M3.BarToCandle, tug: M3.Tug, timeline: M3.Timeline, builder: M3.Builder, dip: M3.Dip, after: M3.AfterCards,
};
