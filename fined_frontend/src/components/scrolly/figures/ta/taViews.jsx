// Every drawn scene a TA step can name with `view`.
import * as M1 from "./taViewsM1";
import * as M2 from "./taViewsM2";
import * as M3 from "./taViewsM3";
import * as M4 from "./taViewsM4";
import * as M5 from "./taViewsM5";
import * as M6 from "./taViewsM6";
import * as M7 from "./taViewsM7";
import * as M8 from "./taViewsM8";

export const VIEWS = {
  lane: M1.Lane, flip: M1.FlipCard, handshake: M1.Handshake, ticket: M1.Ticket, ruler: M1.Ruler, paths: M1.Paths, coin: M1.Coin, grid100: M1.Grid100,
  wheel: M2.Wheel, assets: M2.Assets, calmwild: M2.CalmWild, pillars: M2.Pillars, ohlc: M2.Ohlc,
  table: M3.Table, thin: M3.Thin, buildbar: M3.BuildBar, rulers: M3.Rulers, b2c: M3.BarToCandle, tug: M3.Tug, timeline: M3.Timeline, builder: M3.Builder, dip: M3.Dip, after: M3.AfterCards,
  phones: M4.TwoPhones, foldweek: M4.FoldWeek, tray: M4.Tray, clockday: M4.ClockDay, wall: M4.Wall, mood: M4.Mood, dial: M4.Dial, holders: M4.Holders, mapzoom: M4.MapZoom, shopping: M4.Shopping, seesaw: M4.Seesaw,
  trendwalk: M5.TrendWalk, stallday: M5.StallDay, around: M5.AroundCandle, twoplaces: M5.TwoPlaces, tenruns: M5.TenRuns, decksort: M5.DeckSort, family: M5.Family, clouds: M5.Clouds, gate: M5.Gate, caliper: M5.Caliper, erased: M5.Erased, cointrend: M5.CoinTrend,
  tugday: M6.TugDay, whichpasses: M6.WhichPasses, latecheck: M6.LateCheck, riskjar: M6.RiskJar, borrowbook: M6.BorrowBook, gapslip: M6.GapSlip, sizegauge: M6.SizeGauge, threeroads: M6.ThreeRoads, practicelog: M6.PracticeLog,
  kitefight: M7.KiteFight, topparts: M7.TopParts, twocolours: M7.TwoColours, reststop: M7.RestStop, smallerbet: M7.SmallerBet, samedoor: M7.SameDoor, thinbody: M7.ThinBody, busyorquiet: M7.BusyOrQuiet, notecard: M7.NoteCard,
  umbrelladay: M8.UmbrellaDay, wickblocks: M8.WickBlocks, hillumbrella: M8.HillUmbrella, flipstar: M8.FlipStar, twopeople: M8.TwoPeople, fullcheck: M8.FullCheck, familyrecap: M8.FamilyRecap,
};
