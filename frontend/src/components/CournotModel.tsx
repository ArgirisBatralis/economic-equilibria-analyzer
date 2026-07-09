import { useEffect, useState } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Title,
} from "chart.js";
import { Bar, Line, Scatter } from "react-chartjs-2";
import { solveCournot } from "../services/api";
import type { CournotResult } from "../types/models";
import { exportToCsv } from "../utils/exportCsv";
import { exportPdf } from "../utils/exportPdf";
import Tabs from "./Tabs";
import { translations, type Language } from "../i18n/translations";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Title
);

type CournotModelProps = {
  language: Language;
};

function CournotModel({ language }: CournotModelProps) {
  const t = translations[language];

  const [activeTab, setActiveTab] = useState("overview");

  const [a, setA] = useState(100);
  const [b, setB] = useState(1);
  const [c1, setC1] = useState(10);
  const [c2, setC2] = useState(10);
  const [initialQ1, setInitialQ1] = useState(5);

  const [result, setResult] = useState<CournotResult | null>(null);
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
  id: "strategic",
  label: language === "el" ? "Στρατηγική Δυναμική" : "Strategic Dynamics",
  },
  { id: "export", label: t.export },
];

  async function calculate() {
    try {
      setIsLoading(true);
      setError("");

      const data = await solveCournot(a, b, c1, c2);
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
    setA(100);
    setB(1);
    setC1(10);
    setC2(10);
  }

  function exportResults() {
    if (!result) return;

    exportToCsv("cournot_results.csv", [
      {
        model: "Cournot Duopoly",
        market_demand_intercept_a: a,
        demand_slope_b: b,
        firm_1_marginal_cost_c1: c1,
        firm_2_marginal_cost_c2: c2,
        firm_1_output: result.q1,
        firm_2_output: result.q2,
        total_quantity: result.total_quantity,
        market_price: result.price,
        firm_1_profit: result.profit1,
        firm_2_profit: result.profit2,
      },
    ]);
  }

function exportPdfReport() {
  if (!result) return;

  exportPdf(
    language === "el"
      ? "Αναφορά Ισορροπίας Cournot"
      : "Cournot Equilibrium Report",
    {
      [language === "el" ? "Σταθερός όρος ζήτησης a" : "Demand intercept a"]: a,
      [language === "el" ? "Κλίση ζήτησης b" : "Demand slope b"]: b,
      [language === "el" ? "Οριακό κόστος Επιχείρησης 1 c₁" : "Firm 1 marginal cost c1"]: c1,
      [language === "el" ? "Οριακό κόστος Επιχείρησης 2 c₂" : "Firm 2 marginal cost c2"]: c2,
    },
    {
      [language === "el" ? "Ποσότητα Επιχείρησης 1" : "Firm 1 output"]: result.q1,
      [language === "el" ? "Ποσότητα Επιχείρησης 2" : "Firm 2 output"]: result.q2,
      [language === "el" ? "Συνολική ποσότητα αγοράς" : "Total market quantity"]: result.total_quantity,
      [language === "el" ? "Τιμή αγοράς" : "Market price"]: result.price,
      [language === "el" ? "Κέρδος Επιχείρησης 1" : "Firm 1 profit"]: result.profit1,
      [language === "el" ? "Κέρδος Επιχείρησης 2" : "Firm 2 profit"]: result.profit2,
    },
    language === "el"
      ? "Η ισορροπία Cournot αποτελεί ισορροπία Nash, καθώς καμία επιχείρηση δεν μπορεί να αυξήσει το κέρδος της μεταβάλλοντας μονομερώς την ποσότητα παραγωγής της."
      : "The Cournot equilibrium is a Nash equilibrium because neither firm can increase profit by unilaterally changing its output.",
    {
      language,
      subtitle:
        language === "el"
          ? "Υπολογιστική ανάλυση στρατηγικού ανταγωνισμού ποσοτήτων"
          : "Computational analysis of strategic quantity competition",
      methodology:
        language === "el"
          ? "Το υπόδειγμα βασίζεται σε αντίστροφη γραμμική ζήτηση και σταθερά οριακά κόστη. Η ισορροπία υπολογίζεται από την τομή των συναρτήσεων αντίδρασης των δύο επιχειρήσεων."
          : "The model is based on linear inverse demand and constant marginal costs. Equilibrium is computed from the intersection of the two firms' reaction functions.",
    }
  );
}

  useEffect(() => {
    calculate();
  }, [a, b, c1, c2]);

  const profitChartData =
    result === null
      ? null
      : {
          labels:
            language === "el"
              ? ["Επιχείρηση 1", "Επιχείρηση 2"]
              : ["Firm 1", "Firm 2"],
          datasets: [
            {
              label: language === "el" ? "Κέρδος" : "Profit",
              data: [result.profit1, result.profit2],
            },
          ],
        };

  const reactionChartData =
    result === null
      ? null
      : {
          datasets: [
            {
              label:
                language === "el"
                  ? "Συνάρτηση αντίδρασης Επιχείρησης 1"
                  : "Firm 1 reaction function",
              data: result.q_values.map((q2Value, index) => ({
                x: result.firm1_reaction[index],
                y: q2Value,
              })),
              showLine: true,
              pointRadius: 0,
              borderWidth: 3,
            },
            {
              label:
                language === "el"
                  ? "Συνάρτηση αντίδρασης Επιχείρησης 2"
                  : "Firm 2 reaction function",
              data: result.q_values.map((q1Value, index) => ({
                x: q1Value,
                y: result.firm2_reaction[index],
              })),
              showLine: true,
              pointRadius: 0,
              borderWidth: 3,
              borderColor: "#2563eb",
              backgroundColor: "#2563eb",             
            },
            {
              label:
                language === "el" ? "Ισορροπία Nash" : "Nash equilibrium",
              data: [{ x: result.q1, y: result.q2 }],
              showLine: false,
              pointRadius: 8,
            },
          ],
        };

        const costValues = [0, 10, 20, 30, 40, 50, 60];

const strategicSteps = (() => {
  const steps = [];
  let q1Current = initialQ1;
  let q2Current = Math.max((a - c2 - b * q1Current) / (2 * b), 0);

  for (let step = 0; step <= 12; step++) {
    const totalQuantity = q1Current + q2Current;
    const price = Math.max(a - b * totalQuantity, 0);
    const profit1 = Math.max((price - c1) * q1Current, 0);
    const profit2 = Math.max((price - c2) * q2Current, 0);

    steps.push({
      step,
      q1: Number(q1Current.toFixed(4)),
      q2: Number(q2Current.toFixed(4)),
      price: Number(price.toFixed(4)),
      profit1: Number(profit1.toFixed(4)),
      profit2: Number(profit2.toFixed(4)),
    });

    q1Current = Math.max((a - c1 - b * q2Current) / (2 * b), 0);
    q2Current = Math.max((a - c2 - b * q1Current) / (2 * b), 0);
  }

  return steps;
})();

const strategicChartData = {
  labels: strategicSteps.map((item) => item.step),
  datasets: [
    {
      label: language === "el" ? "Ποσότητα Επιχείρησης 1" : "Firm 1 output",
      data: strategicSteps.map((item) => item.q1),
      borderWidth: 3,
      pointRadius: 4,
    },
    {
      label: language === "el" ? "Ποσότητα Επιχείρησης 2" : "Firm 2 output",
      data: strategicSteps.map((item) => item.q2),
      borderColor: "#2563eb",
      backgroundColor: "#2563eb",   
      borderWidth: 3,
      pointRadius: 4,
    },
  ],
};

        const firm1Reaction =
  result === null ? null : `q₁ = (${a} - ${c1} - ${b}q₂) / ${2 * b}`;

const firm2Reaction =
  result === null ? null : `q₂ = (${a} - ${c2} - ${b}q₁) / ${2 * b}`;

const cournotComparativeData = {
  labels: costValues,
  datasets: [
    {
      label: language === "el" ? "Ποσότητα Επιχείρησης 1" : "Firm 1 output",
      data: costValues.map((cost) => {
        const q1 = Math.max((a - 2 * cost + c2) / (3 * b), 0);
        return Number(q1.toFixed(4));
      }),
      borderColor: "#2563eb",
      backgroundColor: "#2563eb",      
      borderWidth: 3,
      pointRadius: 4,
    },
    {
      label: language === "el" ? "Ποσότητα Επιχείρησης 2" : "Firm 2 output",
      data: costValues.map((cost) => {
        const q2 = Math.max((a - 2 * c2 + cost) / (3 * b), 0);
        return Number(q2.toFixed(4));
      }),
      borderWidth: 3,
      pointRadius: 4,
    },
  ],
};

const cournotProfitComparativeData = {
  labels: costValues,
  datasets: [
    {
      label: language === "el" ? "Κέρδος Επιχείρησης 1" : "Firm 1 profit",
      data: costValues.map((cost) => {
        const q1 = Math.max((a - 2 * cost + c2) / (3 * b), 0);
        const q2 = Math.max((a - 2 * c2 + cost) / (3 * b), 0);
        const price = a - b * (q1 + q2);
        return Number(((price - cost) * q1).toFixed(4));
      }),
      borderWidth: 3,
      pointRadius: 4,
    },
    {
      label: language === "el" ? "Κέρδος Επιχείρησης 2" : "Firm 2 profit",
      data: costValues.map((cost) => {
        const q1 = Math.max((a - 2 * cost + c2) / (3 * b), 0);
        const q2 = Math.max((a - 2 * c2 + cost) / (3 * b), 0);
        const price = a - b * (q1 + q2);
        return Number(((price - c2) * q2).toFixed(4));
      }),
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
                {language === "el" ? "Αντίστροφη Ζήτηση:" : "Inverse Demand:"}
              </strong>{" "}
              P = a - b(q₁ + q₂)
            </p>

            <p>
              <strong>
                {language === "el" ? "Κέρδος Επιχείρησης 1:" : "Firm 1 Profit:"}
              </strong>{" "}
              π₁ = (P - c₁)q₁
            </p>

            <p>
              <strong>
                {language === "el" ? "Κέρδος Επιχείρησης 2:" : "Firm 2 Profit:"}
              </strong>{" "}
              π₂ = (P - c₂)q₂
            </p>

            <p>
              <strong>
                {language === "el"
                  ? "Συνάρτηση Αντίδρασης 1:"
                  : "Reaction Function 1:"}
              </strong>{" "}
              q₁ = (a - c₁ - bq₂) / (2b)
            </p>

            <p>
              <strong>
                {language === "el"
                  ? "Συνάρτηση Αντίδρασης 2:"
                  : "Reaction Function 2:"}
              </strong>{" "}
              q₂ = (a - c₂ - bq₁) / (2b)
            </p>

            <p>
              <strong>
                {language === "el"
                  ? "Έννοια Ισορροπίας:"
                  : "Equilibrium Concept:"}
              </strong>{" "}
              {language === "el" ? "Ισορροπία Nash" : "Nash Equilibrium"}
            </p>
          </section>

          <section className="card">
            <h2>
              {language === "el" ? "Οικονομική Ερμηνεία" : "Economic Interpretation"}
            </h2>
            <p>
              {language === "el"
                ? "Στο υπόδειγμα Cournot, οι επιχειρήσεις επιλέγουν ποσότητες ταυτόχρονα. Κάθε επιχείρηση λαμβάνει υπόψη πώς η ποσότητά της επηρεάζει την τιμή της αγοράς και το κέρδος της."
                : "In the Cournot model, firms choose quantities simultaneously. Each firm considers how its output affects the market price and its own profit."}
            </p>
            <p>
              {language === "el"
                ? "Η ισορροπία Nash προκύπτει στο σημείο τομής των συναρτήσεων αντίδρασης. Σε αυτό το σημείο καμία επιχείρηση δεν μπορεί να αυξήσει το κέρδος της μεταβάλλοντας μονομερώς την ποσότητά της."
                : "The Nash equilibrium occurs at the intersection of the reaction functions. At this point, neither firm can improve profit by changing output unilaterally."}
            </p>
          </section>
        </>
      )}

      {activeTab === "assumptions" && (
  <section className="card">
    <h2>
      {language === "el"
        ? "Υποθέσεις Μοντέλου Cournot"
        : "Cournot Model Assumptions"}
    </h2>

    <ul className="assumptions-list">
      <li>
        {language === "el"
          ? "Υπάρχουν δύο επιχειρήσεις που ανταγωνίζονται στην ίδια αγορά."
          : "There are two firms competing in the same market."}
      </li>

      <li>
        {language === "el"
          ? "Οι επιχειρήσεις επιλέγουν ταυτόχρονα τις ποσότητες παραγωγής τους."
          : "Firms choose their output quantities simultaneously."}
      </li>

      <li>
        {language === "el"
          ? "Κάθε επιχείρηση θεωρεί δεδομένη την ποσότητα της ανταγωνίστριας επιχείρησης."
          : "Each firm takes the rival firm's output as given."}
      </li>

      <li>
        {language === "el"
          ? "Η ζήτηση της αγοράς είναι γραμμική."
          : "Market demand is linear."}
      </li>

      <li>
        {language === "el"
          ? "Το οριακό κόστος παραγωγής είναι σταθερό."
          : "Marginal production costs are constant."}
      </li>

      <li>
        {language === "el"
          ? "Η ισορροπία Nash προκύπτει στο σημείο τομής των συναρτήσεων αντίδρασης."
          : "The Nash equilibrium occurs at the intersection of the reaction functions."}
      </li>
    </ul>
  </section>
)}

      {activeTab === "parameters" && (
        <section className="card">
          <h2>
            {language === "el"
              ? "Παράμετροι Δυοπωλίου Cournot"
              : "Cournot Duopoly Parameters"}
          </h2>

          <label>
            {language === "el"
              ? "Σταθερός όρος ζήτησης αγοράς a"
              : "Market demand intercept a"}
            : {a}
            <input
              type="range"
              min="20"
              max="200"
              value={a}
              onChange={(e) => setA(Number(e.target.value))}
            />
          </label>

          <label>
            {language === "el" ? "Κλίση ζήτησης b" : "Demand slope b"}: {b}
            <input
              type="range"
              min="1"
              max="10"
              value={b}
              onChange={(e) => setB(Number(e.target.value))}
            />
          </label>

          <label>
            {language === "el"
              ? "Οριακό κόστος Επιχείρησης 1 c₁"
              : "Firm 1 marginal cost c1"}
            : {c1}
            <input
              type="range"
              min="0"
              max="80"
              value={c1}
              onChange={(e) => setC1(Number(e.target.value))}
            />
          </label>

          <label>
            {language === "el"
              ? "Οριακό κόστος Επιχείρησης 2 c₂"
              : "Firm 2 marginal cost c2"}
            : {c2}
            <input
              type="range"
              min="0"
              max="80"
              value={c2}
              onChange={(e) => setC2(Number(e.target.value))}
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
      ? "Αποτελέσματα Ισορροπίας Cournot"
      : "Cournot Equilibrium Results"}
  </h2>

  <div className="kpi-grid">
    <div className="kpi-card">
      <span>{language === "el" ? "Ποσότητα Επιχείρησης 1" : "Firm 1 Output"}</span>
      <strong>{result.q1}</strong>
    </div>

    <div className="kpi-card">
      <span>{language === "el" ? "Ποσότητα Επιχείρησης 2" : "Firm 2 Output"}</span>
      <strong>{result.q2}</strong>
    </div>

    <div className="kpi-card">
      <span>{language === "el" ? "Συνολική Ποσότητα" : "Total Quantity"}</span>
      <strong>{result.total_quantity}</strong>
    </div>

    <div className="kpi-card">
      <span>{language === "el" ? "Τιμή Αγοράς" : "Market Price"}</span>
      <strong>{result.price}</strong>
    </div>

    <div className="kpi-card">
      <span>{language === "el" ? "Κέρδος Επιχείρησης 1" : "Firm 1 Profit"}</span>
      <strong>{result.profit1}</strong>
    </div>

    <div className="kpi-card">
      <span>{language === "el" ? "Κέρδος Επιχείρησης 2" : "Firm 2 Profit"}</span>
      <strong>{result.profit2}</strong>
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
            ? "Η ισορροπία Cournot είναι ισορροπία Nash, καθώς καμία επιχείρηση δεν έχει κίνητρο να μεταβάλει μονομερώς την ποσότητα παραγωγής της."
            : "The Cournot equilibrium is a Nash equilibrium because neither firm has an incentive to unilaterally change its output."}
        </li>

        <li>
          {result.q1 > result.q2
            ? language === "el"
              ? "Η Επιχείρηση 1 παράγει μεγαλύτερη ποσότητα από την Επιχείρηση 2."
              : "Firm 1 produces a larger output than Firm 2."
            : result.q2 > result.q1
            ? language === "el"
              ? "Η Επιχείρηση 2 παράγει μεγαλύτερη ποσότητα από την Επιχείρηση 1."
              : "Firm 2 produces a larger output than Firm 1."
            : language === "el"
            ? "Οι δύο επιχειρήσεις παράγουν ίσες ποσότητες."
            : "Both firms produce equal quantities."}
        </li>

        <li>
          {result.profit1 > result.profit2
            ? language === "el"
              ? "Η Επιχείρηση 1 επιτυγχάνει υψηλότερο κέρδος."
              : "Firm 1 achieves higher profit."
            : result.profit2 > result.profit1
            ? language === "el"
              ? "Η Επιχείρηση 2 επιτυγχάνει υψηλότερο κέρδος."
              : "Firm 2 achieves higher profit."
            : language === "el"
            ? "Οι δύο επιχειρήσεις επιτυγχάνουν ίσα κέρδη."
            : "Both firms achieve equal profits."}
        </li>

        <li>
          {language === "el"
            ? "Η συνολική ποσότητα επηρεάζει την τιμή αγοράς μέσω της αντίστροφης συνάρτησης ζήτησης."
            : "Total output affects the market price through the inverse demand function."}
        </li>
      </ul>
    </section>
  </>
)}

{activeTab === "derivation" && result && (
  <section className="card formula-card">
    <h2>
      {language === "el"
        ? "Μαθηματική Παράγωγη Cournot"
        : "Cournot Mathematical Derivation"}
    </h2>

    <p>
      <strong>
        {language === "el" ? "Αντίστροφη Ζήτηση" : "Inverse Demand"}
      </strong>
    </p>

    <p>P = a - b(q₁ + q₂)</p>

    <p>
      P = {a} - {b}(q₁ + q₂)
    </p>

    <hr />

    <p>
      <strong>
        {language === "el"
          ? "Συνάρτηση Κέρδους Επιχείρησης 1"
          : "Firm 1 Profit Function"}
      </strong>
    </p>

    <p>π₁ = (P - c₁)q₁</p>

    <p>
      π₁ = ({a} - {b}(q₁ + q₂) - {c1})q₁
    </p>

    <hr />

    <p>
      <strong>
        {language === "el"
          ? "Συνάρτηση Κέρδους Επιχείρησης 2"
          : "Firm 2 Profit Function"}
      </strong>
    </p>

    <p>π₂ = (P - c₂)q₂</p>

    <p>
      π₂ = ({a} - {b}(q₁ + q₂) - {c2})q₂
    </p>

    <hr />

    <p>
      <strong>
        {language === "el"
          ? "Συναρτήσεις Αντίδρασης"
          : "Reaction Functions"}
      </strong>
    </p>

    <p>{firm1Reaction}</p>
    <p>{firm2Reaction}</p>

    <hr />

    <p>
      <strong>
        {language === "el"
          ? "Ισορροπία Nash"
          : "Nash Equilibrium"}
      </strong>
    </p>

    <p>
      q₁* = {result.q1}
    </p>

    <p>
      q₂* = {result.q2}
    </p>

    <p>
      Q* = q₁* + q₂* = {result.total_quantity}
    </p>

    <p>
      P* = {result.price}
    </p>
  </section>
)}

{activeTab === "visualization" &&
  result &&
  profitChartData &&
  reactionChartData &&
  !error && (
    <>
      <section className="card">
        <h2>
          {language === "el"
            ? "Οπτικοποίηση Συναρτήσεων Αντίδρασης"
            : "Reaction Function Visualization"}
        </h2>

        <Scatter
          data={reactionChartData}
          options={{
            responsive: true,
            plugins: {
              title: {
                display: true,
                text:
                  language === "el"
                    ? "Συναρτήσεις Αντίδρασης Cournot και Ισορροπία Nash"
                    : "Cournot Reaction Functions and Nash Equilibrium",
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
                      ? "Ποσότητα Επιχείρησης 1 q₁"
                      : "Firm 1 output q1",
                },
              },
              y: {
                title: {
                  display: true,
                  text:
                    language === "el"
                      ? "Ποσότητα Επιχείρησης 2 q₂"
                      : "Firm 2 output q2",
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
            ? "Το γράφημα παρουσιάζει τις συναρτήσεις αντίδρασης των δύο επιχειρήσεων. Το σημείο τομής τους αντιστοιχεί στην ισορροπία Nash, όπου καμία επιχείρηση δεν έχει κίνητρο να μεταβάλει μονομερώς την παραγωγή της."
            : "The chart displays the reaction functions of the two firms. Their intersection corresponds to the Nash equilibrium, where neither firm has an incentive to unilaterally change its output."}
        </p>
      </section>

      <section className="card">
        <h2>
          {language === "el" ? "Οπτικοποίηση Κερδών" : "Profit Visualization"}
        </h2>

        <Bar
          data={profitChartData}
          options={{
            responsive: true,
            plugins: {
              title: {
                display: true,
                text:
                  language === "el"
                    ? "Κέρδη Επιχειρήσεων στην Ισορροπία Cournot"
                    : "Firm Profits at Cournot Equilibrium",
              },
              legend: {
                display: true,
              },
            },
            scales: {
              y: {
                title: {
                  display: true,
                  text: language === "el" ? "Κέρδος" : "Profit",
                },
                beginAtZero: true,
              },
            },
          }}
        />
      </section>

      <section className="card chart-insight-card">
        <h2>{language === "el" ? "Ερμηνεία Γραφήματος" : "Chart Interpretation"}</h2>
        <p>
          {language === "el"
            ? "Το γράφημα συγκρίνει τα κέρδη των δύο επιχειρήσεων στην ισορροπία. Διαφορές στα κέρδη συνήθως προκύπτουν από διαφορετικά οριακά κόστη ή από ασύμμετρες ποσότητες παραγωγής."
            : "The chart compares firm profits at equilibrium. Profit differences typically arise from different marginal costs or asymmetric production quantities."}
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
          ? "Τα γραφήματα δείχνουν πώς μεταβάλλονται οι ποσότητες και τα κέρδη των επιχειρήσεων όταν αλλάζει το οριακό κόστος της Επιχείρησης 1."
          : "The charts show how firm outputs and profits change when Firm 1 marginal cost changes."}
      </p>
    </section>

    <section className="card">
      <h2>
        {language === "el"
          ? "Επίδραση του Κόστους στις Ποσότητες"
          : "Effect of Cost on Outputs"}
      </h2>

      <Line
        data={cournotComparativeData}
        options={{
          responsive: true,
          plugins: {
            title: {
              display: true,
              text:
                language === "el"
                  ? "Ποσότητες Ισορροπίας και Κόστος Επιχείρησης 1"
                  : "Equilibrium Outputs and Firm 1 Cost",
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
                    ? "Οριακό κόστος Επιχείρησης 1 c₁"
                    : "Firm 1 marginal cost c1",
              },
            },
            y: {
              title: {
                display: true,
                text: language === "el" ? "Ποσότητα" : "Output",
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
          ? "Όταν αυξάνεται το οριακό κόστος της Επιχείρησης 1, η βέλτιστη ποσότητά της τείνει να μειώνεται. Η ανταγωνίστρια επιχείρηση μπορεί να επεκτείνει την παραγωγή της ως στρατηγική αντίδραση."
          : "When Firm 1 marginal cost increases, its optimal output tends to decrease. The rival firm may expand production as a strategic response."}
      </p>
    </section>

    <section className="card">
      <h2>
        {language === "el"
          ? "Επίδραση του Κόστους στα Κέρδη"
          : "Effect of Cost on Profits"}
      </h2>

      <Line
        data={cournotProfitComparativeData}
        options={{
          responsive: true,
          plugins: {
            title: {
              display: true,
              text:
                language === "el"
                  ? "Κέρδη Ισορροπίας και Κόστος Επιχείρησης 1"
                  : "Equilibrium Profits and Firm 1 Cost",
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
                    ? "Οριακό κόστος Επιχείρησης 1 c₁"
                    : "Firm 1 marginal cost c1",
              },
            },
            y: {
              title: {
                display: true,
                text: language === "el" ? "Κέρδος" : "Profit",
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
          ? "Η αύξηση του κόστους μειώνει την κερδοφορία της Επιχείρησης 1. Παράλληλα, μπορεί να αλλάξει την κατανομή κερδών στην αγορά, επειδή η Επιχείρηση 2 αντιμετωπίζει διαφορετικό στρατηγικό περιβάλλον."
          : "A cost increase reduces Firm 1 profitability. It can also change the distribution of profits in the market because Firm 2 faces a different strategic environment."}
      </p>
    </section>
  </>
)}

{activeTab === "strategic" && result && (
  <>
    <section className="card">
      <h2>
        {language === "el"
          ? "Στρατηγική Δυναμική Cournot"
          : "Cournot Strategic Dynamics"}
      </h2>

      <p>
        {language === "el"
          ? "Η ενότητα παρουσιάζει μια επαναληπτική διαδικασία βέλτιστων αποκρίσεων, όπου κάθε επιχείρηση προσαρμόζει την ποσότητά της με βάση την ποσότητα της άλλης επιχείρησης."
          : "This section presents an iterative best-response process, where each firm adjusts its output based on the rival firm's output."}
      </p>

      <label>
        {language === "el"
          ? "Αρχική ποσότητα Επιχείρησης 1"
          : "Initial Firm 1 output"}
        : {initialQ1}
        <input
          type="range"
          min="0"
          max="80"
          value={initialQ1}
          onChange={(e) => setInitialQ1(Number(e.target.value))}
        />
      </label>
    </section>

    <section className="card result">
      <h2>
        {language === "el"
          ? "Σύγκλιση προς Ισορροπία Nash"
          : "Convergence Toward Nash Equilibrium"}
      </h2>

      <p>
        <strong>
          {language === "el" ? "Ισορροπία q₁*:" : "Equilibrium q1*:"}
        </strong>{" "}
        {result.q1}
      </p>

      <p>
        <strong>
          {language === "el" ? "Ισορροπία q₂*:" : "Equilibrium q2*:"}
        </strong>{" "}
        {result.q2}
      </p>

      <p>
        <strong>
          {language === "el" ? "Αρχική q₁:" : "Initial q1:"}
        </strong>{" "}
        {initialQ1}
      </p>
    </section>

    <section className="card">
      <h2>
        {language === "el"
          ? "Οπτικοποίηση Στρατηγικής Δυναμικής"
          : "Strategic Dynamics Visualization"}
      </h2>

      <Line
        data={strategicChartData}
        options={{
          responsive: true,
          plugins: {
            title: {
              display: true,
              text:
                language === "el"
                  ? "Επαναληπτική Σύγκλιση Ποσοτήτων"
                  : "Iterative Quantity Convergence",
            },
            legend: {
              display: true,
            },
          },
          scales: {
            x: {
              title: {
                display: true,
                text: language === "el" ? "Βήμα" : "Step",
              },
            },
            y: {
              title: {
                display: true,
                text: language === "el" ? "Ποσότητα" : "Quantity",
              },
            },
          },
        }}
      />
    </section>

    <section className="card">
      <h2>
        {language === "el"
          ? "Πίνακας Επαναλήψεων"
          : "Iteration Table"}
      </h2>

      <div className="table-container">
        <table className="results-table">
          <thead>
            <tr>
              <th>{language === "el" ? "Βήμα" : "Step"}</th>
              <th>q₁</th>
              <th>q₂</th>
              <th>{language === "el" ? "Τιμή" : "Price"}</th>
              <th>{language === "el" ? "Κέρδος 1" : "Profit 1"}</th>
              <th>{language === "el" ? "Κέρδος 2" : "Profit 2"}</th>
            </tr>
          </thead>

          <tbody>
            {strategicSteps.map((item) => (
              <tr key={item.step}>
                <td>{item.step}</td>
                <td>{item.q1}</td>
                <td>{item.q2}</td>
                <td>{item.price}</td>
                <td>{item.profit1}</td>
                <td>{item.profit2}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
    <section className="card chart-insight-card">
  <h2>{language === "el" ? "Ερμηνεία Γραφήματος" : "Chart Interpretation"}</h2>
  <p>
    {language === "el"
      ? "Το γράφημα δείχνει την επαναληπτική διαδικασία βέλτιστων αποκρίσεων. Καθώς κάθε επιχείρηση προσαρμόζει την παραγωγή της στην ποσότητα της άλλης, οι ποσότητες συγκλίνουν σταδιακά προς την ισορροπία Nash."
      : "The chart shows the iterative best-response process. As each firm adjusts output to the rival's quantity, both quantities gradually converge toward the Nash equilibrium."}
  </p>
</section>
  </>
)}

      {activeTab === "export" && result && !error && (
        <section className="card result">
          <h2>{language === "el" ? "Εξαγωγή Αποτελεσμάτων" : "Export Results"}</h2>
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

export default CournotModel;