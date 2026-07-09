import { useEffect, useState } from "react";
import {
  Chart as ChartJS,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Title,
} from "chart.js";
import { Line, Scatter } from "react-chartjs-2";
import { solveISLM } from "../services/api";
import type { ISLMResult } from "../types/models";
import { exportToCsv } from "../utils/exportCsv";
import { exportPdf } from "../utils/exportPdf";
import Tabs from "./Tabs";
import { translations, type Language } from "../i18n/translations";

ChartJS.register(
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Title
);

type ISLMModelProps = {
  language: Language;
};

function ISLMModel({ language }: ISLMModelProps) {
  const t = translations[language];

  const [activeTab, setActiveTab] = useState("overview");

  const [C0, setC0] = useState(50);
  const [c, setC] = useState(0.6);
  const [I0, setI0] = useState(40);
  const [i, setI] = useState(5);
  const [G, setG] = useState(50);
  const [M, setM] = useState(100);
  const [P, setP] = useState(1);
  const [k, setK] = useState(0.5);
  const [h, setH] = useState(10);
  const [policyG, setPolicyG] = useState(80);
  const [policyM, setPolicyM] = useState(150);

  const [result, setResult] = useState<ISLMResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

const tabs = [
  { id: "overview", label: t.overview },
  { id: "assumptions", label: t.assumptions },
  { id: "parameters", label: t.parameters },
  { id: "results", label: t.results },
  {
  id: "derivation",
  label: language === "el" ? "Μαθηματική Παράγωγη" : "Derivation",
  },
  { id: "visualization", label: t.visualization },
  { id: "comparative", label: t.comparativeStatics },
  {
  id: "policy",
  label: language === "el" ? "Πολιτική" : "Policy Simulation",
  },
  { id: "export", label: t.export },
];

  async function calculate() {
    try {
      setIsLoading(true);
      setError("");

      const data = await solveISLM(C0, c, I0, i, G, M, P, k, h);
      setResult(data);
    } catch (error) {
      if (error instanceof Error) {
        setError(error.message);
      } else {
        setError("Unexpected error occurred.");
      }
    } finally {
      setIsLoading(false);
    }
  }

  function resetParameters() {
    setC0(50);
    setC(0.6);
    setI0(40);
    setI(5);
    setG(50);
    setM(100);
    setP(1);
    setK(0.5);
    setH(10);
  }

  function exportResults() {
    if (!result) return;

    exportToCsv("islm_results.csv", [
      {
        model: "IS-LM Model",
        autonomous_consumption_C0: C0,
        marginal_propensity_to_consume_c: c,
        autonomous_investment_I0: I0,
        investment_sensitivity_i: i,
        government_spending_G: G,
        money_supply_M: M,
        price_level_P: P,
        money_demand_income_sensitivity_k: k,
        money_demand_interest_sensitivity_h: h,
        equilibrium_income: result.income,
        equilibrium_interest_rate: result.interest_rate,
      },
    ]);
  }

function exportPdfReport() {
  if (!result) return;

  exportPdf(
    language === "el"
      ? "Αναφορά Ισορροπίας IS–LM"
      : "IS–LM Equilibrium Report",
    {
      [language === "el" ? "Αυτόνομη κατανάλωση C₀" : "Autonomous consumption C0"]: C0,
      [language === "el" ? "Οριακή ροπή προς κατανάλωση c" : "Marginal propensity to consume c"]: c,
      [language === "el" ? "Αυτόνομη επένδυση I₀" : "Autonomous investment I0"]: I0,
      [language === "el" ? "Ευαισθησία επένδυσης i" : "Investment sensitivity i"]: i,
      [language === "el" ? "Κρατικές δαπάνες G" : "Government spending G"]: G,
      [language === "el" ? "Προσφορά χρήματος M" : "Money supply M"]: M,
      [language === "el" ? "Επίπεδο τιμών P" : "Price level P"]: P,
      [language === "el" ? "Ευαισθησία ζήτησης χρήματος στο εισόδημα k" : "Money demand income sensitivity k"]: k,
      [language === "el" ? "Ευαισθησία ζήτησης χρήματος στο επιτόκιο h" : "Money demand interest sensitivity h"]: h,
    },
    {
      [language === "el" ? "Εισόδημα ισορροπίας Y*" : "Equilibrium income Y*"]: result.income,
      [language === "el" ? "Επιτόκιο ισορροπίας r*" : "Equilibrium interest rate r*"]: result.interest_rate,
    },
    language === "el"
      ? "Η ισορροπία IS–LM προκύπτει στο σημείο όπου η αγορά αγαθών και η αγορά χρήματος βρίσκονται ταυτόχρονα σε ισορροπία. Το αποτέλεσμα δείχνει τον συνδυασμό εισοδήματος και επιτοκίου που καθαρίζει και τις δύο αγορές."
      : "The IS–LM equilibrium occurs where the goods market and the money market are simultaneously in equilibrium. The result shows the income-interest rate combination that clears both markets.",
    {
      language,
      subtitle:
        language === "el"
          ? "Υπολογιστική ανάλυση βραχυχρόνιας μακροοικονομικής ισορροπίας"
          : "Computational analysis of short-run macroeconomic equilibrium",
      methodology:
        language === "el"
          ? "Το υπόδειγμα επιλύει ταυτόχρονα την καμπύλη IS και την καμπύλη LM. Η ισορροπία προκύπτει από την ισότητα των σχέσεων αγοράς αγαθών και αγοράς χρήματος."
          : "The model solves the IS curve and LM curve simultaneously. Equilibrium is obtained from the equality between goods-market and money-market relationships.",
    }
  );
}

  useEffect(() => {
    calculate();
  }, [C0, c, I0, i, G, M, P, k, h]);

  const chartData =
    result === null
      ? null
      : {
          datasets: [
            {
              label: language === "el" ? "Καμπύλη IS" : "IS curve",
              data: result.y_values.map((Y, index) => ({
                x: Y,
                y: result.is_curve[index],
              })),
              showLine: true,
              pointRadius: 0,
              borderWidth: 3,
            },
            {
              label: language === "el" ? "Καμπύλη LM" : "LM curve",
              data: result.y_values.map((Y, index) => ({
                x: Y,
                y: result.lm_curve[index],
              })),
              showLine: true,
              pointRadius: 0,
              borderWidth: 3,
            },
            {
              label:
                language === "el"
                  ? "Μακροοικονομική ισορροπία"
                  : "Macroeconomic equilibrium",
              data: [{ x: result.income, y: result.interest_rate }],
              showLine: false,
              pointRadius: 8,
            },
          ],
        };

        const governmentSpendingValues = [20, 50, 80, 110, 140];

const islmComparativeData = {
  labels: governmentSpendingValues,
  datasets: [
    {
      label:
        language === "el"
          ? "Εισόδημα ισορροπίας"
          : "Equilibrium income",
      data: governmentSpendingValues.map((governmentSpending) => {
        const numerator = h * (C0 + I0 + governmentSpending) + i * (M / P);
        const denominator = h * (1 - c) + i * k;
        const equilibriumIncome = numerator / denominator;
        return Number(equilibriumIncome.toFixed(4));
      }),
      borderWidth: 3,
      pointRadius: 4,
    },
    {
      label:
        language === "el"
          ? "Επιτόκιο ισορροπίας"
          : "Equilibrium interest rate",
      data: governmentSpendingValues.map((governmentSpending) => {
        const numerator = h * (C0 + I0 + governmentSpending) + i * (M / P);
        const denominator = h * (1 - c) + i * k;
        const equilibriumIncome = numerator / denominator;
        const equilibriumInterestRate = (k * equilibriumIncome - M / P) / h;
        return Number(equilibriumInterestRate.toFixed(4));
      }),
      borderColor: "#2563eb",
      backgroundColor: "#2563eb",   
      borderWidth: 3,
      pointRadius: 4,
    },
  ],
};

const isNumerator = C0 + I0 + G;
const realMoneySupply = M / P;

const islmDenominator = h * (1 - c) + i * k;
const islmIncome = (h * isNumerator + i * realMoneySupply) / islmDenominator;
const islmInterestRate = (k * islmIncome - realMoneySupply) / h;

function calculateISLMEquilibrium(
  governmentSpending: number,
  moneySupply: number
) {
  const numerator = h * (C0 + I0 + governmentSpending) + i * (moneySupply / P);
  const denominator = h * (1 - c) + i * k;

  const income = numerator / denominator;
  const interestRate = (k * income - moneySupply / P) / h;

  return {
    income: Number(income.toFixed(4)),
    interestRate: Number(interestRate.toFixed(4)),
  };
}

const baselinePolicy = calculateISLMEquilibrium(G, M);
const fiscalPolicy = calculateISLMEquilibrium(policyG, M);
const monetaryPolicy = calculateISLMEquilibrium(G, policyM);

const policySimulationData = {
  labels:
    language === "el"
      ? ["Βασικό", "Δημοσιονομική", "Νομισματική"]
      : ["Baseline", "Fiscal", "Monetary"],
  datasets: [
    {
      label:
        language === "el"
          ? "Εισόδημα ισορροπίας"
          : "Equilibrium income",
      data: [
        baselinePolicy.income,
        fiscalPolicy.income,
        monetaryPolicy.income,
      ],
      borderWidth: 3,
      pointRadius: 4,
    },
    {
      label:
        language === "el"
          ? "Επιτόκιο ισορροπίας"
          : "Equilibrium interest rate",
      data: [
        baselinePolicy.interestRate,
        fiscalPolicy.interestRate,
        monetaryPolicy.interestRate,
      ],
      borderColor: "#2563eb",
      backgroundColor: "#2563eb",   
      borderWidth: 3,
      pointRadius: 4,
    },
  ],
};

  return (
    <>
      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {isLoading && (
        <section className="card info-message">
          <p>{t.calculating}</p>
        </section>
      )}

      {error && (
        <section className="card error-message">
          <p>{error}</p>
        </section>
      )}

      {activeTab === "overview" && (
        <>
          <section className="card formula-card">
            <h2>
              {language === "el" ? "Διατύπωση Μοντέλου" : "Model Formulation"}
            </h2>

            <p>
              <strong>
                {language === "el"
                  ? "Αγορά Αγαθών / Καμπύλη IS:"
                  : "Goods Market / IS Curve:"}
              </strong>{" "}
              Y = C₀ + cY + I₀ - ir + G
            </p>

            <p>
              <strong>
                {language === "el"
                  ? "Αγορά Χρήματος / Καμπύλη LM:"
                  : "Money Market / LM Curve:"}
              </strong>{" "}
              M / P = kY - hr
            </p>

            <p>
              <strong>
                {language === "el" ? "IS αναδιατυπωμένη:" : "IS Rearranged:"}
              </strong>{" "}
              r = (C₀ + I₀ + G - (1 - c)Y) / i
            </p>

            <p>
              <strong>
                {language === "el" ? "LM αναδιατυπωμένη:" : "LM Rearranged:"}
              </strong>{" "}
              r = (kY - M / P) / h
            </p>

            <p>
              <strong>
                {language === "el"
                  ? "Συνθήκη Ισορροπίας:"
                  : "Equilibrium Condition:"}
              </strong>{" "}
              IS = LM
            </p>
          </section>

          <section className="card">
            <h2>
              {language === "el"
                ? "Οικονομική Ερμηνεία"
                : "Economic Interpretation"}
            </h2>

            <p>
              {language === "el"
                ? "Η καμπύλη IS αναπαριστά την ισορροπία στην αγορά αγαθών, ενώ η καμπύλη LM αναπαριστά την ισορροπία στην αγορά χρήματος."
                : "The IS curve represents equilibrium in the goods market, while the LM curve represents equilibrium in the money market."}
            </p>

            <p>
              {language === "el"
                ? "Το σημείο τομής τους δίνει το επίπεδο μακροοικονομικής ισορροπίας του εισοδήματος και του επιτοκίου."
                : "Their intersection gives the macroeconomic equilibrium level of income and the interest rate."}
            </p>
          </section>
        </>
      )}

      {activeTab === "assumptions" && (
  <section className="card">
    <h2>
      {language === "el"
        ? "Υποθέσεις Υποδείγματος IS–LM"
        : "IS–LM Model Assumptions"}
    </h2>

    <ul className="assumptions-list">
      <li>
        {language === "el"
          ? "Το επίπεδο τιμών θεωρείται σταθερό στη βραχυχρόνια περίοδο."
          : "The price level is fixed in the short run."}
      </li>

      <li>
        {language === "el"
          ? "Η οικονομία είναι κλειστή χωρίς εξωτερικό τομέα."
          : "The economy is closed with no foreign sector."}
      </li>

      <li>
        {language === "el"
          ? "Η κατανάλωση εξαρτάται θετικά από το εισόδημα."
          : "Consumption depends positively on income."}
      </li>

      <li>
        {language === "el"
          ? "Η επένδυση εξαρτάται αρνητικά από το επιτόκιο."
          : "Investment depends negatively on the interest rate."}
      </li>

      <li>
        {language === "el"
          ? "Η ζήτηση χρήματος εξαρτάται θετικά από το εισόδημα και αρνητικά από το επιτόκιο."
          : "Money demand depends positively on income and negatively on the interest rate."}
      </li>

      <li>
        {language === "el"
          ? "Η ισορροπία επιτυγχάνεται όταν η αγορά αγαθών και η αγορά χρήματος βρίσκονται ταυτόχρονα σε ισορροπία."
          : "Equilibrium occurs when the goods market and money market are simultaneously in equilibrium."}
      </li>
    </ul>
  </section>
)}

      {activeTab === "parameters" && (
        <section className="card">
          <h2>
            {language === "el"
              ? "Παράμετροι Υποδείγματος IS–LM"
              : "IS–LM Model Parameters"}
          </h2>

          <label>
            {language === "el"
              ? "Αυτόνομη κατανάλωση C₀"
              : "Autonomous consumption C₀"}
            : {C0}
            <input
              type="range"
              min="0"
              max="150"
              value={C0}
              onChange={(e) => setC0(Number(e.target.value))}
            />
          </label>

          <label>
            {language === "el"
              ? "Οριακή ροπή προς κατανάλωση c"
              : "Marginal propensity to consume c"}
            : {c}
            <input
              type="range"
              min="0.1"
              max="0.95"
              step="0.05"
              value={c}
              onChange={(e) => setC(Number(e.target.value))}
            />
          </label>

          <label>
            {language === "el" ? "Αυτόνομη επένδυση I₀" : "Autonomous investment I₀"}: {I0}
            <input
              type="range"
              min="0"
              max="150"
              value={I0}
              onChange={(e) => setI0(Number(e.target.value))}
            />
          </label>

          <label>
            {language === "el" ? "Ευαισθησία επένδυσης i" : "Investment sensitivity i"}: {i}
            <input
              type="range"
              min="1"
              max="30"
              value={i}
              onChange={(e) => setI(Number(e.target.value))}
            />
          </label>

          <label>
            {language === "el" ? "Κρατικές δαπάνες G" : "Government spending G"}: {G}
            <input
              type="range"
              min="0"
              max="200"
              value={G}
              onChange={(e) => setG(Number(e.target.value))}
            />
          </label>

          <label>
            {language === "el" ? "Προσφορά χρήματος M" : "Money supply M"}: {M}
            <input
              type="range"
              min="20"
              max="300"
              value={M}
              onChange={(e) => setM(Number(e.target.value))}
            />
          </label>

          <label>
            {language === "el" ? "Επίπεδο τιμών P" : "Price level P"}: {P}
            <input
              type="range"
              min="0.5"
              max="5"
              step="0.1"
              value={P}
              onChange={(e) => setP(Number(e.target.value))}
            />
          </label>

          <label>
            {language === "el"
              ? "Ευαισθησία ζήτησης χρήματος στο εισόδημα k"
              : "Money demand sensitivity to income k"}
            : {k}
            <input
              type="range"
              min="0.1"
              max="2"
              step="0.1"
              value={k}
              onChange={(e) => setK(Number(e.target.value))}
            />
          </label>

          <label>
            {language === "el"
              ? "Ευαισθησία ζήτησης χρήματος στο επιτόκιο h"
              : "Money demand sensitivity to interest rate h"}
            : {h}
            <input
              type="range"
              min="1"
              max="50"
              value={h}
              onChange={(e) => setH(Number(e.target.value))}
            />
          </label>

          <button onClick={resetParameters}>{t.resetParameters}</button>
        </section>
      )}

{activeTab === "results" && result && !error && (
  <>
    <section className="card result">
  <h2>
    {language === "el"
      ? "Αποτελέσματα Ισορροπίας IS–LM"
      : "IS–LM Equilibrium Results"}
  </h2>

  <div className="kpi-grid">
    <div className="kpi-card">
      <span>{language === "el" ? "Εισόδημα Ισορροπίας Y*" : "Equilibrium Income Y*"}</span>
      <strong>{result.income}</strong>
    </div>

    <div className="kpi-card">
      <span>{language === "el" ? "Επιτόκιο Ισορροπίας r*" : "Equilibrium Interest Rate r*"}</span>
      <strong>{result.interest_rate}</strong>
    </div>
  </div>
</section>

    <section className="card insights-card">
      <h2>
        {language === "el"
          ? "Οικονομική Ερμηνεία Αποτελεσμάτων"
          : "Economic Insights"}
      </h2>

      <ul className="insights-list">
        <li>
          {language === "el"
            ? "Η ισορροπία IS–LM προκύπτει όταν η αγορά αγαθών και η αγορά χρήματος βρίσκονται ταυτόχρονα σε ισορροπία."
            : "The IS–LM equilibrium occurs when the goods market and the money market are simultaneously in equilibrium."}
        </li>

        <li>
          {result.income > 200
            ? language === "el"
              ? "Το εισόδημα ισορροπίας είναι σχετικά υψηλό, υποδηλώνοντας αυξημένη συνολική ζήτηση."
              : "Equilibrium income is relatively high, suggesting stronger aggregate demand."
            : language === "el"
            ? "Το εισόδημα ισορροπίας είναι σχετικά χαμηλό, υποδηλώνοντας περιορισμένη συνολική ζήτηση."
            : "Equilibrium income is relatively low, suggesting weaker aggregate demand."}
        </li>

        <li>
          {result.interest_rate > 5
            ? language === "el"
              ? "Το επιτόκιο ισορροπίας είναι σχετικά υψηλό, γεγονός που μπορεί να περιορίζει την επένδυση."
              : "The equilibrium interest rate is relatively high, which may restrict investment."
            : language === "el"
            ? "Το επιτόκιο ισορροπίας είναι σχετικά χαμηλό, γεγονός που μπορεί να ενισχύει την επένδυση."
            : "The equilibrium interest rate is relatively low, which may stimulate investment."}
        </li>

        <li>
          {language === "el"
            ? "Η δημοσιονομική και νομισματική πολιτική μπορούν να μετατοπίσουν τις καμπύλες IS και LM και να αλλάξουν την ισορροπία."
            : "Fiscal and monetary policy can shift the IS and LM curves and change the equilibrium."}
        </li>
      </ul>
    </section>
  </>
)}

      {activeTab === "derivation" && (
  <section className="card formula-card">
    <h2>
      {language === "el"
        ? "Μαθηματική Παράγωγη IS–LM"
        : "IS–LM Mathematical Derivation"}
    </h2>

    <p>
      <strong>{language === "el" ? "Καμπύλη IS" : "IS Curve"}</strong>
    </p>

    <p>Y = C₀ + cY + I₀ - ir + G</p>

    <p>
      Y = {C0} + {c}Y + {I0} - {i}r + {G}
    </p>

    <p>
      r = (C₀ + I₀ + G - (1 - c)Y) / i
    </p>

    <p>
      r = ({C0} + {I0} + {G} - (1 - {c})Y) / {i}
    </p>

    <hr />

    <p>
      <strong>{language === "el" ? "Καμπύλη LM" : "LM Curve"}</strong>
    </p>

    <p>M / P = kY - hr</p>

    <p>
      {M} / {P} = {k}Y - {h}r
    </p>

    <p>
      r = (kY - M / P) / h
    </p>

    <p>
      r = ({k}Y - {realMoneySupply.toFixed(4)}) / {h}
    </p>

    <hr />

    <p>
      <strong>
        {language === "el"
          ? "Συνθήκη Ισορροπίας"
          : "Equilibrium Condition"}
      </strong>
    </p>

    <p>IS = LM</p>

    <p>
      (C₀ + I₀ + G - (1 - c)Y) / i = (kY - M / P) / h
    </p>

    <hr />

    <p>
      <strong>
        {language === "el"
          ? "Εισόδημα Ισορροπίας"
          : "Equilibrium Income"}
      </strong>
    </p>

    <p>
      Y* = [h(C₀ + I₀ + G) + i(M/P)] / [h(1 - c) + ik]
    </p>

    <p>
      Y* = [{h}({C0} + {I0} + {G}) + {i}({realMoneySupply.toFixed(
        4
      )})] / [{h}(1 - {c}) + {i} × {k}]
    </p>

    <p>Y* = {islmIncome.toFixed(4)}</p>

    <hr />

    <p>
      <strong>
        {language === "el"
          ? "Επιτόκιο Ισορροπίας"
          : "Equilibrium Interest Rate"}
      </strong>
    </p>

    <p>r* = (kY* - M/P) / h</p>

    <p>
      r* = ({k} × {islmIncome.toFixed(4)} -{" "}
      {realMoneySupply.toFixed(4)}) / {h}
    </p>

    <p>r* = {islmInterestRate.toFixed(4)}</p>
  </section>
)}

      {activeTab === "visualization" && result && chartData && !error && (
  <>
    <section className="card">
      <h2>
        {language === "el" ? "Οπτικοποίηση IS–LM" : "IS–LM Visualization"}
      </h2>

      <Scatter
        data={chartData}
        options={{
          responsive: true,
          plugins: {
            title: {
              display: true,
              text:
                language === "el"
                  ? "Ισορροπία IS–LM"
                  : "IS–LM Equilibrium",
            },
            legend: {
              display: true,
            },
          },
          scales: {
            x: {
              title: {
                display: true,
                text: language === "el" ? "Εισόδημα Y" : "Income Y",
              },
            },
            y: {
              title: {
                display: true,
                text:
                  language === "el" ? "Επιτόκιο r" : "Interest rate r",
              },
            },
          },
        }}
      />
    </section>

    <section className="card chart-insight-card">
      <h2>{language === "el" ? "Ερμηνεία Γραφήματος" : "Chart Interpretation"}</h2>
      <p>
        {language === "el"
          ? "Το γράφημα δείχνει την τομή των καμπυλών IS και LM. Το σημείο τομής αντιπροσωπεύει το επίπεδο εισοδήματος και επιτοκίου όπου η αγορά αγαθών και η αγορά χρήματος βρίσκονται ταυτόχρονα σε ισορροπία."
          : "The chart shows the intersection of the IS and LM curves. The intersection represents the income and interest rate where the goods market and money market are simultaneously in equilibrium."}
      </p>
    </section>
  </>
)}

{activeTab === "comparative" && (
  <>
    <section className="card">
      <h2>
        {language === "el"
          ? "Συγκριτική Στατική Ανάλυση"
          : "Comparative Statics"}
      </h2>

      <p>
        {language === "el"
          ? "Το γράφημα δείχνει πώς μεταβάλλονται το εισόδημα και το επιτόκιο ισορροπίας όταν αλλάζουν οι κρατικές δαπάνες."
          : "The chart shows how equilibrium income and interest rate change when government spending changes."}
      </p>

      <Line
        data={islmComparativeData}
        options={{
          responsive: true,
          plugins: {
            title: {
              display: true,
              text:
                language === "el"
                  ? "Επίδραση των Κρατικών Δαπανών στην Ισορροπία"
                  : "Effect of Government Spending on Equilibrium",
            },
            legend: {
              display: true,
            },
          },
          scales: {
            x: {
              title: {
                display: true,
                text:
                  language === "el"
                    ? "Κρατικές δαπάνες G"
                    : "Government spending G",
              },
            },
            y: {
              title: {
                display: true,
                text:
                  language === "el"
                    ? "Εισόδημα / Επιτόκιο"
                    : "Income / Interest rate",
              },
            },
          },
        }}
      />
    </section>

    <section className="card chart-insight-card">
      <h2>{language === "el" ? "Ερμηνεία Γραφήματος" : "Chart Interpretation"}</h2>
      <p>
        {language === "el"
          ? "Η αύξηση των κρατικών δαπανών μετατοπίζει την καμπύλη IS προς τα δεξιά. Αυτό αυξάνει το εισόδημα ισορροπίας και συνήθως οδηγεί σε υψηλότερο επιτόκιο λόγω αυξημένης ζήτησης χρήματος."
          : "An increase in government spending shifts the IS curve to the right. This raises equilibrium income and usually leads to a higher interest rate because money demand increases."}
      </p>
    </section>
  </>
)}

{activeTab === "policy" && (
  <>
    <section className="card">
      <h2>
        {language === "el"
          ? "Προσομοίωση Δημοσιονομικής και Νομισματικής Πολιτικής"
          : "Fiscal and Monetary Policy Simulation"}
      </h2>

      <p>
        {language === "el"
          ? "Η ενότητα συγκρίνει την αρχική ισορροπία με ένα σενάριο δημοσιονομικής επέκτασης και ένα σενάριο νομισματικής επέκτασης."
          : "This section compares the baseline equilibrium with a fiscal expansion scenario and a monetary expansion scenario."}
      </p>

      <label>
        {language === "el"
          ? "Κρατικές δαπάνες μετά τη δημοσιονομική επέκταση"
          : "Government spending after fiscal expansion"}
        : {policyG}
        <input
          type="range"
          min="0"
          max="250"
          value={policyG}
          onChange={(e) => setPolicyG(Number(e.target.value))}
        />
      </label>

      <label>
        {language === "el"
          ? "Προσφορά χρήματος μετά τη νομισματική επέκταση"
          : "Money supply after monetary expansion"}
        : {policyM}
        <input
          type="range"
          min="20"
          max="400"
          value={policyM}
          onChange={(e) => setPolicyM(Number(e.target.value))}
        />
      </label>
    </section>

    <section className="card">
      <h2>
        {language === "el"
          ? "Πίνακας Πολιτικής"
          : "Policy Comparison Table"}
      </h2>

      <div className="table-container">
        <table className="results-table">
          <thead>
            <tr>
              <th>{language === "el" ? "Σενάριο" : "Scenario"}</th>
              <th>{language === "el" ? "Εισόδημα Y*" : "Income Y*"}</th>
              <th>{language === "el" ? "Επιτόκιο r*" : "Interest Rate r*"}</th>
              <th>{language === "el" ? "Μεταβολή Y" : "Change in Y"}</th>
              <th>{language === "el" ? "Μεταβολή r" : "Change in r"}</th>
            </tr>
          </thead>

          <tbody>
            <tr>
              <td>{language === "el" ? "Βασικό" : "Baseline"}</td>
              <td>{baselinePolicy.income}</td>
              <td>{baselinePolicy.interestRate}</td>
              <td>0</td>
              <td>0</td>
            </tr>

            <tr>
              <td>{language === "el" ? "Δημοσιονομική επέκταση" : "Fiscal expansion"}</td>
              <td>{fiscalPolicy.income}</td>
              <td>{fiscalPolicy.interestRate}</td>
              <td>{(fiscalPolicy.income - baselinePolicy.income).toFixed(4)}</td>
              <td>{(fiscalPolicy.interestRate - baselinePolicy.interestRate).toFixed(4)}</td>
            </tr>

            <tr>
              <td>{language === "el" ? "Νομισματική επέκταση" : "Monetary expansion"}</td>
              <td>{monetaryPolicy.income}</td>
              <td>{monetaryPolicy.interestRate}</td>
              <td>{(monetaryPolicy.income - baselinePolicy.income).toFixed(4)}</td>
              <td>{(monetaryPolicy.interestRate - baselinePolicy.interestRate).toFixed(4)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section className="card">
      <h2>
        {language === "el"
          ? "Οπτικοποίηση Πολιτικής"
          : "Policy Visualization"}
      </h2>

      <Line
        data={policySimulationData}
        options={{
          responsive: true,
          plugins: {
            title: {
              display: true,
              text:
                language === "el"
                  ? "Επίδραση Πολιτικής στο Εισόδημα και το Επιτόκιο"
                  : "Effect of Policy on Income and Interest Rate",
            },
            legend: {
              display: true,
            },
          },
          scales: {
            y: {
              title: {
                display: true,
                text:
                  language === "el"
                    ? "Εισόδημα / Επιτόκιο"
                    : "Income / Interest Rate",
              },
            },
          },
        }}
      />
    </section>
    <section className="card chart-insight-card">
  <h2>{language === "el" ? "Ερμηνεία Γραφήματος" : "Chart Interpretation"}</h2>
  <p>
    {language === "el"
      ? "Η δημοσιονομική επέκταση τείνει να αυξάνει το εισόδημα αλλά μπορεί να αυξήσει και το επιτόκιο. Η νομισματική επέκταση αυξάνει τη ρευστότητα, ενισχύει το εισόδημα και συνήθως μειώνει την πίεση στα επιτόκια."
      : "Fiscal expansion tends to increase income but may also raise the interest rate. Monetary expansion increases liquidity, supports income, and usually reduces pressure on interest rates."}
  </p>
</section>
  </>
)}

      {activeTab === "export" && result && !error && (
        <section className="card result">
          <h2>
            {language === "el" ? "Εξαγωγή Αποτελεσμάτων" : "Export Results"}
          </h2>

          <p>
            {language === "el"
              ? "Μπορείτε να εξαγάγετε τις τρέχουσες παραμέτρους και τα αποτελέσματα ισορροπίας σε αρχείο CSV."
              : "You can export the current parameters and equilibrium results to a CSV file."}
          </p>

          <div className="export-buttons">
            <button onClick={exportResults}>{t.exportCsv}</button>
            <button onClick={exportPdfReport}>{t.exportPdf}</button>
          </div>
        </section>
      )}
    </>
  );
}

export default ISLMModel;