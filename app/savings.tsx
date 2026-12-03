"use client";

import { useState } from "react";

const dollars = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export function Savings() {
  const [people, setPeople] = useState(4);
  const [reduction, setReduction] = useState(10);
  const annualWaste = people === 4 ? 2913 : 728 * people;

  return (
    <div className="calculator">
      <div className="calculator-result">
        <output aria-live="polite" htmlFor="household reduction">{dollars.format(annualWaste * reduction / 100)}</output>
        <span>potential savings / year</span>
      </div>
      <div className="calculator-controls">
        <label className="control-row" htmlFor="household">
          Household size
          <select id="household" value={people} onChange={(event) => setPeople(Number(event.target.value))}>
            {[1, 2, 3, 4, 5, 6].map((count) => <option key={count} value={count}>{count} {count === 1 ? "person" : "people"}</option>)}
          </select>
        </label>
        <label className="control-row" htmlFor="reduction">Food waste cut <span>{reduction}%</span></label>
        <input id="reduction" type="range" min="0" max="30" value={reduction} aria-valuetext={`${reduction}% less waste`} onChange={(event) => setReduction(Number(event.target.value))} />
        <div className="range-labels" aria-hidden="true"><span>0%</span><span>30%</span></div>
      </div>
      <p className="fine-print">Illustrative estimate using the <a href="https://www.epa.gov/land-research/estimating-cost-food-waste-american-consumers">EPA’s food waste costs</a> and the reduction you choose.</p>
    </div>
  );
}
