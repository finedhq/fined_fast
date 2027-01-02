// The record of one round, used by the worksheet.
import { inr } from "../../../components/scrolly/figures/collegeW06Math";
import { COVERS, eventById, priceOf } from "./wheelMath";

export default function RoundTable({ run, years }) {
  return (
    <div className="cc-table-wrap">
      <table className="cc-table">
        <thead><tr><th>When</th><th>What happened</th><th>Bill*</th><th>Insurance paid</th><th>Arjun paid</th><th>Savings</th></tr></thead>
        <tbody>
          {run.log.map((l) => [
            l.q % 4 === 0 && <tr key={`y${l.q}`} className="is-year"><td colSpan="6">Year {l.q / 4 + 1} cover: {years[l.q / 4]?.length ? years[l.q / 4].map((id) => COVERS.find((c) => c.id === id).name).join(" + ") : "none"}, {inr(priceOf(years[l.q / 4] || []))}</td></tr>,
            l.event !== "none" && <tr key={l.q}><td>Spin {l.q + 1}</td><td>{eventById(l.event).name}</td><td>{inr(l.bill)}</td><td>{inr(l.cover)}</td><td>{inr(l.own)}</td><td className={l.money < 0 ? "is-red" : ""}>{inr(l.money)}</td></tr>,
          ])}
        </tbody>
      </table>
    </div>
  );
}
