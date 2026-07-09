import { useEffect, useState } from "react";
import {
  Chart as ChartJS,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Tooltip,
  Legend,
  Title,
} from "chart.js";
import { Bar, Chart, Line, Scatter } from "react-chartjs-2";
import { solveSupplyDemand } from "../services/api";
import type { SupplyDemandResult } from "../types/models";
import { exportToCsv } from "../utils/exportCsv";
import { exportPdf } from "../utils/exportPdf";
import Tabs from "./Tabs";
import { translations, type Language } from "../i18n/translations";
import { MatrixController, MatrixElement } from "chartjs-chart-matrix";

ChartJS.register(
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  MatrixController,
  MatrixElement,
  Tooltip,
  Legend,
  Title
);

type SupplyDemandModelProps = {
  language: Language;
};

function SupplyDemandModel({ language }: SupplyDemandModelProps) {
  const t = translations[language];

  const [activeTab, setActiveTab] = useState("overview");

  const [a, setA] = useState(100);
  const [b, setB] = useState(2);
  const [c, setC] = useState(20);
  const [d, setD] = useState(1);
  const [initialPrice, setInitialPrice] = useState(5);

  const [result, setResult] = useState<SupplyDemandResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [tax, setTax] = useState(10);

const tabs = [
  { id: "overview", label: t.overview },
  { id: "assumptions", label: t.assumptions },
  { id: "parameters", label: t.parameters },
  { id: "results", label: t.results },
  {
  id: "elasticity",
  label: language === "el" ? "Ελαστικότητα" : "Elasticity",
},
  {
  id: "derivation",
  label: language === "el" ? "Μαθηματική Παράγωγη" : "Derivation",
  },
  { id: "visualization", label: t.visualization },
  {
    id: "welfare",
    label: language === "el" ? "Ευημερία" : "Welfare Analysis",
  },
  { id: "comparative", label: t.comparativeStatics },
  {
    id: "policy",
    label: language === "el" ? "Πολιτική" : "Policy Simulation",
  },
  {
    id: "scenarios",
    label: language === "el" ? "Σενάρια" : "Scenarios",
  },
  {
  id: "adjustment",
  label: language === "el" ? "Προσαρμογή" : "Adjustment",
  },
  {
    id: "heatmap",
    label: language === "el" ? "Χάρτης Ευαισθησίας" : "Sensitivity Heatmap",
  },
  { id: "export", label: t.export },
];

  async function calculate() {
    try {
      setIsLoading(true);
      setError("");

      const data = await solveSupplyDemand(a, b, c, d);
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
    setB(2);
    setC(20);
    setD(1);
  }

  function exportResults() {
    if (!result) return;

    exportToCsv("supply_demand_results.csv", [
    {
      model: "Supply-Demand",
      demand_intercept_a: a,
      demand_slope_b: b,
      supply_intercept_c: c,
      supply_slope_d: d,
      equilibrium_price: result.price,
      equilibrium_quantity: result.quantity,
      consumer_surplus: result.consumer_surplus,
      producer_surplus: result.producer_surplus,
      total_surplus: result.total_surplus,
    },
    ]);
  }

function exportPdfReport() {
  if (!result) return;

  exportPdf(
    language === "el"
      ? "Αναφορά Ισορροπίας Προσφοράς–Ζήτησης"
      : "Supply–Demand Equilibrium Report",
    {
      [language === "el" ? "Σταθερός όρος ζήτησης a" : "Demand intercept a"]: a,
      [language === "el" ? "Κλίση ζήτησης b" : "Demand slope b"]: b,
      [language === "el" ? "Σταθερός όρος προσφοράς c" : "Supply intercept c"]: c,
      [language === "el" ? "Κλίση προσφοράς d" : "Supply slope d"]: d,
    },
    {
      [language === "el" ? "Τιμή ισορροπίας" : "Equilibrium price"]: result.price,
      [language === "el" ? "Ποσότητα ισορροπίας" : "Equilibrium quantity"]: result.quantity,
      [language === "el" ? "Πλεόνασμα καταναλωτή" : "Consumer surplus"]:
        result.consumer_surplus,
      [language === "el" ? "Πλεόνασμα παραγωγού" : "Producer surplus"]:
        result.producer_surplus,
      [language === "el" ? "Συνολικό πλεόνασμα" : "Total surplus"]:
        result.total_surplus,
    },
    language === "el"
      ? "Η ισορροπία επιτυγχάνεται στο σημείο όπου η ζητούμενη ποσότητα ισούται με την προσφερόμενη ποσότητα. Το συνολικό πλεόνασμα εκφράζει τη συνολική οικονομική ευημερία που δημιουργείται στην αγορά."
      : "Equilibrium occurs where quantity demanded equals quantity supplied. Total surplus represents the overall economic welfare generated in the market.",
    {
      language,
      subtitle:
        language === "el"
          ? "Υπολογιστική ανάλυση ανταγωνιστικής αγοράς"
          : "Computational analysis of a competitive market",
      methodology:
        language === "el"
          ? "Το υπόδειγμα βασίζεται σε γραμμικές συναρτήσεις ζήτησης και προσφοράς. Η ισορροπία υπολογίζεται επιλύοντας την εξίσωση Qd = Qs."
          : "The model is based on linear demand and supply functions. Equilibrium is computed by solving Qd = Qs.",
    }
  );
}

  useEffect(() => {
    calculate();
  }, [a, b, c, d]);

  const chartData =
    result === null
      ? null
      : {
          datasets: [
            {
              label: language === "el" ? "Ζήτηση" : "Demand",
              data: result.demand.map((quantity, index) => ({
                x: quantity,
                y: result.prices[index],
              })),
              showLine: true,
              pointRadius: 0,
              borderWidth: 3,
            },
            {
              label: language === "el" ? "Προσφορά" : "Supply",
              data: result.supply.map((quantity, index) => ({
                x: quantity,
                y: result.prices[index],
              })),
              showLine: true,
              pointRadius: 0,
              borderWidth: 3,
            },
            {
              label: language === "el" ? "Ισορροπία" : "Equilibrium",
              data: [{ x: result.quantity, y: result.price }],
              showLine: false,
              pointRadius: 8,
            },
          ],
        };

        const comparativeData = {
  labels: [60, 80, 100, 120, 140],
  datasets: [
    {
      label:
        language === "el"
          ? "Τιμή ισορροπίας"
          : "Equilibrium price",
      data: [60, 80, 100, 120, 140].map(
        (aValue) => (aValue - c) / (b + d)
      ),
      borderColor: "#2563eb",
      backgroundColor: "#2563eb",
      borderWidth: 3,
      pointRadius: 4,
    },
    {
      label:
        language === "el"
          ? "Ποσότητα ισορροπίας"
          : "Equilibrium quantity",
      data: [60, 80, 100, 120, 140].map((aValue) => {
        const price = (aValue - c) / (b + d);
        return aValue - b * price;
      }),
      borderColor: "#16a34a",
      backgroundColor: "#16a34a",
      borderWidth: 3,
      pointRadius: 4,
    },
  ],
};

const welfareData =
  result === null
    ? null
    : {
        labels:
          language === "el"
            ? ["Πλεόνασμα Καταναλωτή", "Πλεόνασμα Παραγωγού"]
            : ["Consumer Surplus", "Producer Surplus"],
        datasets: [
          {
            label: language === "el" ? "Πλεόνασμα" : "Surplus",
            data: [result.consumer_surplus, result.producer_surplus],
          },
        ],
      };

      const policyAnalysis =
  result === null
    ? null
    : (() => {
        const producerPrice = (a - c - b * tax) / (b + d);
        const consumerPrice = producerPrice + tax;
        const taxedQuantity = a - b * consumerPrice;

        const safeQuantity = Math.max(taxedQuantity, 0);

        const taxRevenue = tax * safeQuantity;
        const deadweightLoss =
          0.5 * tax * Math.max(result.quantity - safeQuantity, 0);

        return {
          producerPrice: Number(producerPrice.toFixed(4)),
          consumerPrice: Number(consumerPrice.toFixed(4)),
          taxedQuantity: Number(safeQuantity.toFixed(4)),
          taxRevenue: Number(taxRevenue.toFixed(4)),
          deadweightLoss: Number(deadweightLoss.toFixed(4)),
        };
      })();

      const policyChartData =
  result === null || policyAnalysis === null
    ? null
    : {
        labels:
          language === "el"
            ? ["Αρχική ποσότητα", "Ποσότητα μετά τον φόρο"]
            : ["Original quantity", "Quantity after tax"],
        datasets: [
          {
            label: language === "el" ? "Ποσότητα" : "Quantity",
            data: [result.quantity, policyAnalysis.taxedQuantity],
          },
        ],
      };

      const derivationPrice =
  ((a - c) / (b + d)).toFixed(4);

const derivationQuantity =
  (a - b * Number(derivationPrice)).toFixed(4);

      function calculateScenario(
  scenarioA: number,
  scenarioB: number,
  scenarioC: number,
  scenarioD: number
) {
  const price = (scenarioA - scenarioC) / (scenarioB + scenarioD);
  const quantity = scenarioA - scenarioB * price;

  const maxWtp = scenarioA / scenarioB;
  const minSupplyPrice = -scenarioC / scenarioD;

  const consumerSurplus = 0.5 * (maxWtp - price) * quantity;
  const producerSurplus = 0.5 * (price - minSupplyPrice) * quantity;

  return {
    price: Number(price.toFixed(4)),
    quantity: Number(quantity.toFixed(4)),
    consumerSurplus: Number(consumerSurplus.toFixed(4)),
    producerSurplus: Number(producerSurplus.toFixed(4)),
    totalSurplus: Number((consumerSurplus + producerSurplus).toFixed(4)),
  };
}

const demandElasticity =
  result === null
    ? null
    : Number((-b * (result.price / result.quantity)).toFixed(4));

const supplyElasticity =
  result === null
    ? null
    : Number((d * (result.price / result.quantity)).toFixed(4));

function classifyElasticity(value: number) {
  const absoluteValue = Math.abs(value);

  if (absoluteValue > 1) {
    return language === "el" ? "Ελαστική" : "Elastic";
  }

  if (absoluteValue < 1) {
    return language === "el" ? "Ανελαστική" : "Inelastic";
  }

  return language === "el" ? "Μοναδιαία ελαστικότητα" : "Unit elastic";
}

const elasticityChartData =
  demandElasticity === null || supplyElasticity === null
    ? null
    : {
        labels:
          language === "el"
            ? ["Ελαστικότητα Ζήτησης", "Ελαστικότητα Προσφοράς"]
            : ["Demand Elasticity", "Supply Elasticity"],
        datasets: [
          {
            label: language === "el" ? "Ελαστικότητα" : "Elasticity",
            data: [Math.abs(demandElasticity), supplyElasticity],
            backgroundColor: ["#2563eb", "#16a34a"],
          },
        ],
      };

const scenarioResults = [
  {
    name: language === "el" ? "Βασικό σενάριο" : "Baseline",
    ...calculateScenario(a, b, c, d),
  },
  {
    name: language === "el" ? "Υψηλή ζήτηση" : "High demand",
    ...calculateScenario(a + 30, b, c, d),
  },
  {
    name: language === "el" ? "Χαμηλή προσφορά" : "Low supply",
    ...calculateScenario(a, b, c + 30, d),
  },
];

const scenarioChartData = {
  labels: scenarioResults.map((scenario) => scenario.name),
  datasets: [
    {
      label:
        language === "el"
          ? "Τιμή ισορροπίας"
          : "Equilibrium price",
      data: scenarioResults.map((scenario) => scenario.price),
    },
    {
      label:
        language === "el"
          ? "Ποσότητα ισορροπίας"
          : "Equilibrium quantity",
      data: scenarioResults.map((scenario) => scenario.quantity),
    },
  ],
};

const adjustmentSteps =
  result === null
    ? []
    : (() => {
        const steps = [];
        let currentPrice = initialPrice;
        const adjustmentSpeed = 0.08;

        for (let step = 0; step <= 25; step++) {
          const quantityDemanded = a - b * currentPrice;
          const quantitySupplied = c + d * currentPrice;
          const excessDemand = quantityDemanded - quantitySupplied;

          steps.push({
            step,
            price: Number(currentPrice.toFixed(4)),
            quantityDemanded: Number(quantityDemanded.toFixed(4)),
            quantitySupplied: Number(quantitySupplied.toFixed(4)),
            excessDemand: Number(excessDemand.toFixed(4)),
          });

          currentPrice = currentPrice + adjustmentSpeed * excessDemand;
        }

        return steps;
      })();

const adjustmentChartData = {
  labels: adjustmentSteps.map((item) => item.step),
  datasets: [
    {
      label:
        language === "el"
          ? "Τιμή προσαρμογής"
          : "Adjustment price",
      data: adjustmentSteps.map((item) => item.price),
      borderWidth: 3,
      pointRadius: 3,
    },
    {
      label:
        language === "el"
          ? "Τιμή ισορροπίας"
          : "Equilibrium price",
      data: adjustmentSteps.map(() => result?.price ?? 0),
      borderColor: "#2563eb",
      backgroundColor: "#2563eb",       
      borderWidth: 2,
      pointRadius: 0,
      borderDash: [6, 6],
    },
  ],
};

const heatmapValues = [];

for (let demandA = 60; demandA <= 140; demandA += 20) {
  for (let supplyC = 0; supplyC <= 80; supplyC += 20) {
    heatmapValues.push({
      x: demandA,
      y: supplyC,
      v: Number(((demandA - supplyC) / (b + d)).toFixed(4)),
    });
  }
}

const heatmapData = {
  datasets: [
    {
      label:
        language === "el" ? "Τιμή ισορροπίας" : "Equilibrium price",
      data: heatmapValues,
      backgroundColor(context: any) {
        const value = context.raw.v;
        const alpha = Math.min(Math.max(value / 50, 0.15), 1);
        return `rgba(37, 99, 235, ${alpha})`;
      },
      borderColor: "white",
      borderWidth: 2,
      width: 90,
      height: 70,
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
            <h2>{language === "el" ? "Διατύπωση Μοντέλου" : "Model Formulation"}</h2>

            <p>
              <strong>{language === "el" ? "Ζήτηση:" : "Demand:"}</strong> Qd = a - bP
            </p>

            <p>
              <strong>{language === "el" ? "Προσφορά:" : "Supply:"}</strong> Qs = c + dP
            </p>

            <p>
              <strong>
                {language === "el"
                  ? "Συνθήκη Ισορροπίας:"
                  : "Equilibrium condition:"}
              </strong>{" "}
              Qd = Qs
            </p>

            <p>
              <strong>
                {language === "el" ? "Τιμή Ισορροπίας:" : "Equilibrium price:"}
              </strong>{" "}
              P* = (a - c) / (b + d)
            </p>
          </section>

          <section className="card">
            <h2>{language === "el" ? "Οικονομική Ερμηνεία" : "Economic Interpretation"}</h2>
            <p>
              {language === "el"
                ? "Η ισορροπία επιτυγχάνεται όταν η ζητούμενη ποσότητα είναι ίση με την προσφερόμενη ποσότητα. Σε αυτό το σημείο δεν υπάρχει υπερβάλλουσα ζήτηση ή υπερβάλλουσα προσφορά."
                : "The equilibrium occurs where quantity demanded equals quantity supplied. At this point, there is no excess demand or excess supply in the market."}
            </p>
          </section>
        </>
      )}

      {activeTab === "assumptions" && (
  <section className="card">
    <h2>{language === "el" ? "Υποθέσεις Μοντέλου" : "Model Assumptions"}</h2>

    <ul className="assumptions-list">
      <li>
        {language === "el"
          ? "Η ζήτηση και η προσφορά είναι γραμμικές συναρτήσεις της τιμής."
          : "Demand and supply are linear functions of price."}
      </li>

      <li>
        {language === "el"
          ? "Η αγορά είναι ανταγωνιστική και οι συμμετέχοντες δέχονται την τιμή ως δεδομένη."
          : "The market is competitive and agents are price takers."}
      </li>

      <li>
        {language === "el"
          ? "Δεν υπάρχουν εξωτερικές παρεμβάσεις, όπως φόροι, επιδοτήσεις ή ανώτατες τιμές."
          : "There are no external interventions such as taxes, subsidies, or price ceilings."}
      </li>

      <li>
        {language === "el"
          ? "Η ισορροπία προκύπτει όταν η ζητούμενη ποσότητα ισούται με την προσφερόμενη ποσότητα."
          : "Equilibrium occurs when quantity demanded equals quantity supplied."}
      </li>
    </ul>
  </section>
)}

      {activeTab === "parameters" && (
        <section className="card">
          <h2>{language === "el" ? "Παράμετροι Προσφοράς–Ζήτησης" : "Supply–Demand Parameters"}</h2>

          <label>
            {language === "el" ? "Σταθερός όρος ζήτησης a" : "Demand intercept a"}: {a}
            <input
              type="range"
              min="10"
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
            {language === "el" ? "Σταθερός όρος προσφοράς c" : "Supply intercept c"}: {c}
            <input
              type="range"
              min="0"
              max="100"
              value={c}
              onChange={(e) => setC(Number(e.target.value))}
            />
          </label>

          <label>
            {language === "el" ? "Κλίση προσφοράς d" : "Supply slope d"}: {d}
            <input
              type="range"
              min="1"
              max="10"
              value={d}
              onChange={(e) => setD(Number(e.target.value))}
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
      ? "Αποτελέσματα Ισορροπίας και Ευημερίας"
      : "Equilibrium and Welfare Results"}
  </h2>

  <div className="kpi-grid">
    <div className="kpi-card">
      <span>{language === "el" ? "Τιμή Ισορροπίας" : "Equilibrium Price"}</span>
      <strong>{result.price}</strong>
    </div>

    <div className="kpi-card">
      <span>{language === "el" ? "Ποσότητα Ισορροπίας" : "Equilibrium Quantity"}</span>
      <strong>{result.quantity}</strong>
    </div>

    <div className="kpi-card">
      <span>{language === "el" ? "Πλεόνασμα Καταναλωτή" : "Consumer Surplus"}</span>
      <strong>{result.consumer_surplus}</strong>
    </div>

    <div className="kpi-card">
      <span>{language === "el" ? "Πλεόνασμα Παραγωγού" : "Producer Surplus"}</span>
      <strong>{result.producer_surplus}</strong>
    </div>

    <div className="kpi-card">
      <span>{language === "el" ? "Συνολικό Πλεόνασμα" : "Total Surplus"}</span>
      <strong>{result.total_surplus}</strong>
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
          {result.price > 30
            ? language === "el"
              ? "Η τιμή ισορροπίας είναι σχετικά υψηλή για τις τρέχουσες παραμέτρους της αγοράς."
              : "The equilibrium price is relatively high for the current market parameters."
            : language === "el"
            ? "Η τιμή ισορροπίας είναι σχετικά χαμηλή για τις τρέχουσες παραμέτρους της αγοράς."
            : "The equilibrium price is relatively low for the current market parameters."}
        </li>

        <li>
          {result.consumer_surplus > result.producer_surplus
            ? language === "el"
              ? "Οι καταναλωτές απολαμβάνουν μεγαλύτερο πλεόνασμα από τους παραγωγούς."
              : "Consumers obtain a larger surplus than producers."
            : language === "el"
            ? "Οι παραγωγοί απολαμβάνουν μεγαλύτερο πλεόνασμα από τους καταναλωτές."
            : "Producers obtain a larger surplus than consumers."}
        </li>

        <li>
          {result.total_surplus > 0
            ? language === "el"
              ? "Το συνολικό πλεόνασμα είναι θετικό, γεγονός που δείχνει ότι η αγορά δημιουργεί οικονομική ευημερία."
              : "Total surplus is positive, indicating that the market generates economic welfare."
            : language === "el"
            ? "Το συνολικό πλεόνασμα δεν είναι θετικό, γεγονός που υποδηλώνει μη ευνοϊκές συνθήκες αγοράς."
            : "Total surplus is not positive, suggesting unfavorable market conditions."}
        </li>

        <li>
          {language === "el"
            ? "Η αγορά βρίσκεται σε ανταγωνιστική ισορροπία, όπου η ζητούμενη ποσότητα ισούται με την προσφερόμενη ποσότητα."
            : "The market is operating at competitive equilibrium, where quantity demanded equals quantity supplied."}
        </li>
      </ul>
    </section>
  </>
)}

{activeTab === "elasticity" &&
  result &&
  demandElasticity !== null &&
  supplyElasticity !== null &&
  elasticityChartData && (
    <>
      <section className="card result">
        <h2>
          {language === "el"
            ? "Ανάλυση Ελαστικότητας"
            : "Elasticity Analysis"}
        </h2>

        <p>
          <strong>
            {language === "el"
              ? "Ελαστικότητα ζήτησης ως προς την τιμή:"
              : "Price elasticity of demand:"}
          </strong>{" "}
          {demandElasticity}
        </p>

        <p>
          <strong>
            {language === "el"
              ? "Ταξινόμηση ζήτησης:"
              : "Demand classification:"}
          </strong>{" "}
          {classifyElasticity(demandElasticity)}
        </p>

        <p>
          <strong>
            {language === "el"
              ? "Ελαστικότητα προσφοράς ως προς την τιμή:"
              : "Price elasticity of supply:"}
          </strong>{" "}
          {supplyElasticity}
        </p>

        <p>
          <strong>
            {language === "el"
              ? "Ταξινόμηση προσφοράς:"
              : "Supply classification:"}
          </strong>{" "}
          {classifyElasticity(supplyElasticity)}
        </p>
      </section>

      <section className="card insights-card">
        <h2>
          {language === "el"
            ? "Οικονομική Ερμηνεία Ελαστικότητας"
            : "Elasticity Insights"}
        </h2>

        <ul className="insights-list">
          <li>
            {Math.abs(demandElasticity) > 1
              ? language === "el"
                ? "Η ζήτηση είναι ελαστική, επομένως οι καταναλωτές αντιδρούν έντονα σε μεταβολές της τιμής."
                : "Demand is elastic, meaning consumers respond strongly to price changes."
              : language === "el"
              ? "Η ζήτηση είναι ανελαστική, επομένως οι καταναλωτές αντιδρούν σχετικά περιορισμένα σε μεταβολές της τιμής."
              : "Demand is inelastic, meaning consumers respond relatively weakly to price changes."}
          </li>

          <li>
            {supplyElasticity > 1
              ? language === "el"
                ? "Η προσφορά είναι ελαστική, άρα οι παραγωγοί μπορούν να προσαρμόσουν σημαντικά την παραγωγή τους όταν αλλάζει η τιμή."
                : "Supply is elastic, so producers can significantly adjust output when price changes."
              : language === "el"
              ? "Η προσφορά είναι ανελαστική, άρα οι παραγωγοί προσαρμόζουν σχετικά περιορισμένα την παραγωγή τους όταν αλλάζει η τιμή."
              : "Supply is inelastic, so producers adjust output relatively weakly when price changes."}
          </li>

          <li>
            {language === "el"
              ? "Η ελαστικότητα υπολογίζεται στο σημείο ισορροπίας και εξαρτάται από την τιμή, την ποσότητα και τις κλίσεις των συναρτήσεων ζήτησης και προσφοράς."
              : "Elasticity is calculated at the equilibrium point and depends on price, quantity, and the slopes of demand and supply."}
          </li>
        </ul>
      </section>

      <section className="card">
        <h2>
          {language === "el"
            ? "Οπτικοποίηση Ελαστικότητας"
            : "Elasticity Visualization"}
        </h2>

        <Bar
          data={elasticityChartData}
          options={{
            responsive: true,
            plugins: {
              title: {
                display: true,
                text:
                  language === "el"
                    ? "Ελαστικότητα Ζήτησης και Προσφοράς"
                    : "Demand and Supply Elasticity",
              },
              legend: {
                display: true,
              },
            },
            scales: {
              y: {
                title: {
                  display: true,
                  text: language === "el" ? "Απόλυτη τιμή ελαστικότητας" : "Absolute elasticity value",
                },
                beginAtZero: true,
              },
            },
          }}
        />
      </section>
    </>
  )}

{activeTab === "derivation" && (
  <section className="card formula-card">
    <h2>
      {language === "el"
        ? "Μαθηματική Παράγωγη"
        : "Mathematical Derivation"}
    </h2>

    <p>
      <strong>
        {language === "el"
          ? "Συνάρτηση Ζήτησης"
          : "Demand Function"}
      </strong>
    </p>

    <p>Qd = a - bP</p>

    <p>
      Qd = {a} - {b}P
    </p>

    <hr />

    <p>
      <strong>
        {language === "el"
          ? "Συνάρτηση Προσφοράς"
          : "Supply Function"}
      </strong>
    </p>

    <p>Qs = c + dP</p>

    <p>
      Qs = {c} + {d}P
    </p>

    <hr />

    <p>
      <strong>
        {language === "el"
          ? "Συνθήκη Ισορροπίας"
          : "Equilibrium Condition"}
      </strong>
    </p>

    <p>Qd = Qs</p>

    <p>
      {a} - {b}P = {c} + {d}P
    </p>

    <p>
      {a - c} = {b + d}P
    </p>

    <p>
      P* = {(a - c)} / {(b + d)}
    </p>

    <p>
      P* = {derivationPrice}
    </p>

    <hr />

    <p>
      Q* = a - bP*
    </p>

    <p>
      Q* = {a} - {b} × {derivationPrice}
    </p>

    <p>
      Q* = {derivationQuantity}
    </p>
  </section>
)}

{activeTab === "visualization" && result && chartData && !error && (
  <>
    <section className="card">
      <h2>{language === "el" ? "Οπτικοποίηση Ισορροπίας" : "Equilibrium Visualization"}</h2>
      <Scatter
        data={chartData}
        options={{
          responsive: true,
          plugins: {
            title: {
              display: true,
              text:
                language === "el"
                  ? "Ισορροπία Προσφοράς–Ζήτησης"
                  : "Supply–Demand Equilibrium",
            },
            legend: {
              display: true,
            },
          },
          scales: {
            x: {
              title: {
                display: true,
                text: language === "el" ? "Ποσότητα" : "Quantity",
              },
            },
            y: {
              title: {
                display: true,
                text: language === "el" ? "Τιμή" : "Price",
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
          ? "Το γράφημα παρουσιάζει τις καμπύλες ζήτησης και προσφοράς καθώς και το σημείο ισορροπίας. Η ισορροπία εμφανίζεται στο σημείο όπου οι δύο καμπύλες τέμνονται."
          : "The chart displays the demand and supply curves together with the equilibrium point. Equilibrium occurs where the two curves intersect."}
      </p>
    </section>
  </>
)}

      {activeTab === "welfare" && result && welfareData && !error && (
  <>
    <section className="card">
      <h2>
        {language === "el"
          ? "Ανάλυση Ευημερίας"
          : "Welfare Analysis"}
      </h2>

      <p>
        {language === "el"
          ? "Η ανάλυση ευημερίας υπολογίζει το πλεόνασμα καταναλωτή, το πλεόνασμα παραγωγού και το συνολικό πλεόνασμα της αγοράς."
          : "Welfare analysis calculates consumer surplus, producer surplus, and total market surplus."}
      </p>

      <p>
        <strong>
          {language === "el" ? "Συνολικό Πλεόνασμα:" : "Total Surplus:"}
        </strong>{" "}
        {result.total_surplus}
      </p>
    </section>

    <section className="card">
      <h2>
        {language === "el"
          ? "Οπτικοποίηση Πλεονασμάτων"
          : "Surplus Visualization"}
      </h2>

      <Bar
        data={welfareData}
        options={{
          responsive: true,
          plugins: {
            title: {
              display: true,
              text:
                language === "el"
                  ? "Πλεόνασμα Καταναλωτή και Παραγωγού"
                  : "Consumer and Producer Surplus",
            },
            legend: {
              display: true,
            },
          },
          scales: {
            y: {
              title: {
                display: true,
                text: language === "el" ? "Πλεόνασμα" : "Surplus",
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
      ? "Το γράφημα συγκρίνει το πλεόνασμα καταναλωτή και παραγωγού. Η διαφορά μεταξύ τους δείχνει ποια πλευρά της αγοράς απολαμβάνει μεγαλύτερο μέρος της συνολικής ευημερίας."
      : "The chart compares consumer surplus and producer surplus. The difference between them indicates which side of the market captures a larger share of total welfare."}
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
          ? "Το γράφημα δείχνει πώς μεταβάλλονται η τιμή και η ποσότητα ισορροπίας όταν αλλάζει ο σταθερός όρος της ζήτησης a."
          : "The chart shows how equilibrium price and quantity change when the demand intercept a changes."}
      </p>

      <Line
        data={comparativeData}
        options={{
          responsive: true,
          plugins: {
            title: {
              display: true,
              text:
                language === "el"
                  ? "Επίδραση Μεταβολών στη Ζήτηση"
                  : "Effect of Demand Shifts",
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
                    ? "Σταθερός όρος ζήτησης a"
                    : "Demand intercept a",
              },
            },
            y: {
              title: {
                display: true,
                text:
                  language === "el"
                    ? "Τιμή / Ποσότητα"
                    : "Price / Quantity",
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
          ? "Καθώς αυξάνεται ο σταθερός όρος της ζήτησης, η ζήτηση μετατοπίζεται προς τα δεξιά. Αυτό αυξάνει τόσο την τιμή όσο και την ποσότητα ισορροπίας."
          : "As the demand intercept increases, demand shifts outward. This raises both equilibrium price and equilibrium quantity."}
      </p>
    </section>
  </>
)}

{activeTab === "policy" && result && policyAnalysis && policyChartData && !error && (
  <>
    <section className="card">
      <h2>
        {language === "el"
          ? "Προσομοίωση Οικονομικής Πολιτικής"
          : "Policy Simulation"}
      </h2>

      <p>
        {language === "el"
          ? "Η προσομοίωση δείχνει την επίδραση ενός φόρου ανά μονάδα στην τιμή καταναλωτή, την τιμή παραγωγού, την ποσότητα, τα φορολογικά έσοδα και την απώλεια ευημερίας."
          : "The simulation shows the effect of a per-unit tax on consumer price, producer price, quantity, tax revenue, and deadweight loss."}
      </p>

      <label>
        {language === "el" ? "Φόρος ανά μονάδα" : "Per-unit tax"}: {tax}
        <input
          type="range"
          min="0"
          max="50"
          value={tax}
          onChange={(e) => setTax(Number(e.target.value))}
        />
      </label>
    </section>

    <section className="card result">
      <h2>
        {language === "el"
          ? "Αποτελέσματα Φορολογικής Πολιτικής"
          : "Tax Policy Results"}
      </h2>

      <p>
        <strong>
          {language === "el" ? "Τιμή καταναλωτή:" : "Consumer Price:"}
        </strong>{" "}
        {policyAnalysis.consumerPrice}
      </p>

      <p>
        <strong>
          {language === "el" ? "Τιμή παραγωγού:" : "Producer Price:"}
        </strong>{" "}
        {policyAnalysis.producerPrice}
      </p>

      <p>
        <strong>
          {language === "el" ? "Ποσότητα μετά τον φόρο:" : "Quantity after tax:"}
        </strong>{" "}
        {policyAnalysis.taxedQuantity}
      </p>

      <p>
        <strong>
          {language === "el" ? "Φορολογικά έσοδα:" : "Tax Revenue:"}
        </strong>{" "}
        {policyAnalysis.taxRevenue}
      </p>

      <p>
        <strong>
          {language === "el" ? "Απώλεια ευημερίας:" : "Deadweight Loss:"}
        </strong>{" "}
        {policyAnalysis.deadweightLoss}
      </p>
    </section>

    <section className="card">
      <h2>
        {language === "el"
          ? "Οπτικοποίηση Πολιτικής"
          : "Policy Visualization"}
      </h2>

      <Bar
        data={policyChartData}
        options={{
          responsive: true,
          plugins: {
            title: {
              display: true,
              text:
                language === "el"
                  ? "Μεταβολή Ποσότητας λόγω Φόρου"
                  : "Quantity Change Due to Tax",
            },
            legend: {
              display: true,
            },
          },
          scales: {
            y: {
              title: {
                display: true,
                text: language === "el" ? "Ποσότητα" : "Quantity",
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
      ? "Ο φόρος μειώνει την ποσότητα που ανταλλάσσεται στην αγορά. Η μείωση αυτή δημιουργεί απώλεια ευημερίας, παρότι παράγει φορολογικά έσοδα."
      : "The tax reduces the traded market quantity. This reduction creates deadweight loss, even though it generates tax revenue."}
  </p>
</section>
  </>
)}

{activeTab === "scenarios" && (
  <>
    <section className="card">
      <h2>{language === "el" ? "Σύγκριση Σεναρίων" : "Scenario Comparison"}</h2>

      <p>
        {language === "el"
          ? "Η ενότητα συγκρίνει διαφορετικά σενάρια αγοράς ώστε να αξιολογηθεί πώς μεταβάλλονται η ισορροπία και η κοινωνική ευημερία."
          : "This section compares different market scenarios in order to evaluate how equilibrium and social welfare change."}
      </p>
    </section>

    <section className="card">
      <h2>{language === "el" ? "Πίνακας Σεναρίων" : "Scenario Table"}</h2>

      <div className="table-container">
        <table className="results-table">
          <thead>
            <tr>
              <th>{language === "el" ? "Σενάριο" : "Scenario"}</th>
              <th>{language === "el" ? "Τιμή" : "Price"}</th>
              <th>{language === "el" ? "Ποσότητα" : "Quantity"}</th>
              <th>{language === "el" ? "Πλεόνασμα Καταναλωτή" : "Consumer Surplus"}</th>
              <th>{language === "el" ? "Πλεόνασμα Παραγωγού" : "Producer Surplus"}</th>
              <th>{language === "el" ? "Συνολικό Πλεόνασμα" : "Total Surplus"}</th>
            </tr>
          </thead>

          <tbody>
            {scenarioResults.map((scenario) => (
              <tr key={scenario.name}>
                <td>{scenario.name}</td>
                <td>{scenario.price}</td>
                <td>{scenario.quantity}</td>
                <td>{scenario.consumerSurplus}</td>
                <td>{scenario.producerSurplus}</td>
                <td>{scenario.totalSurplus}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>

    <section className="card">
      <h2>
        {language === "el"
          ? "Οπτικοποίηση Σεναρίων"
          : "Scenario Visualization"}
      </h2>

      <Bar
        data={scenarioChartData}
        options={{
          responsive: true,
          plugins: {
            title: {
              display: true,
              text:
                language === "el"
                  ? "Σύγκριση Τιμής και Ποσότητας Ισορροπίας"
                  : "Comparison of Equilibrium Price and Quantity",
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
                    ? "Τιμή / Ποσότητα"
                    : "Price / Quantity",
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
      ? "Η σύγκριση σεναρίων δείχνει πώς διαφορετικές μεταβολές στις συνθήκες της αγοράς επηρεάζουν την τιμή, την ποσότητα και την ευημερία."
      : "The scenario comparison shows how different market conditions affect equilibrium price, quantity, and welfare."}
  </p>
</section>
  </>
)}

{activeTab === "adjustment" && result && (
  <>
    <section className="card">
      <h2>
        {language === "el"
          ? "Διαδικασία Προσαρμογής Τιμής"
          : "Price Adjustment Process"}
      </h2>

      <p>
        {language === "el"
          ? "Η ενότητα δείχνει πώς η τιμή προσαρμόζεται σταδιακά προς την ισορροπία όταν υπάρχει υπερβάλλουσα ζήτηση ή υπερβάλλουσα προσφορά."
          : "This section shows how price gradually adjusts toward equilibrium when there is excess demand or excess supply."}
      </p>

      <label>
        {language === "el" ? "Αρχική τιμή" : "Initial price"}: {initialPrice}
        <input
          type="range"
          min="0"
          max="80"
          value={initialPrice}
          onChange={(e) => setInitialPrice(Number(e.target.value))}
        />
      </label>
    </section>

    <section className="card result">
      <h2>
        {language === "el"
          ? "Κατάσταση Αγοράς στην Αρχική Τιμή"
          : "Market State at Initial Price"}
      </h2>

      <p>
        <strong>
          {language === "el" ? "Τιμή ισορροπίας:" : "Equilibrium price:"}
        </strong>{" "}
        {result.price}
      </p>

      <p>
        <strong>
          {language === "el" ? "Αρχική τιμή:" : "Initial price:"}
        </strong>{" "}
        {initialPrice}
      </p>

      <p>
        <strong>
          {language === "el" ? "Μηχανισμός:" : "Mechanism:"}
        </strong>{" "}
        {initialPrice < result.price
          ? language === "el"
            ? "Υπερβάλλουσα ζήτηση → η τιμή αυξάνεται."
            : "Excess demand → price increases."
          : initialPrice > result.price
          ? language === "el"
            ? "Υπερβάλλουσα προσφορά → η τιμή μειώνεται."
            : "Excess supply → price decreases."
          : language === "el"
          ? "Η αγορά βρίσκεται ήδη σε ισορροπία."
          : "The market is already in equilibrium."}
      </p>
    </section>

    <section className="card">
      <h2>
        {language === "el"
          ? "Οπτικοποίηση Προσαρμογής"
          : "Adjustment Visualization"}
      </h2>

      <Line
        data={adjustmentChartData}
        options={{
          responsive: true,
          plugins: {
            title: {
              display: true,
              text:
                language === "el"
                  ? "Σύγκλιση Τιμής προς την Ισορροπία"
                  : "Price Convergence Toward Equilibrium",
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
                text: language === "el" ? "Τιμή" : "Price",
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
      ? "Η καμπύλη προσαρμογής δείχνει πώς η τιμή κινείται σταδιακά προς την ισορροπία. Η υπερβάλλουσα ζήτηση αυξάνει την τιμή, ενώ η υπερβάλλουσα προσφορά τη μειώνει."
      : "The adjustment path shows how price gradually moves toward equilibrium. Excess demand raises price, while excess supply lowers price."}
  </p>
</section>
  </>
)}

{activeTab === "heatmap" && (
  <>
    <section className="card">
      <h2>
        {language === "el"
          ? "Χάρτης Ευαισθησίας Ισορροπίας"
          : "Equilibrium Sensitivity Heatmap"}
      </h2>

      <p>
        {language === "el"
          ? "Ο χάρτης δείχνει πώς μεταβάλλεται η τιμή ισορροπίας όταν αλλάζουν ταυτόχρονα ο σταθερός όρος ζήτησης a και ο σταθερός όρος προσφοράς c."
          : "The heatmap shows how equilibrium price changes when demand intercept a and supply intercept c change simultaneously."}
      </p>

      <Chart
        type="matrix"
        data={heatmapData}
        options={{
          responsive: true,
          plugins: {
            title: {
              display: true,
              text:
                language === "el"
                  ? "Ευαισθησία Τιμής Ισορροπίας"
                  : "Equilibrium Price Sensitivity",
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
                    ? "Σταθερός όρος ζήτησης a"
                    : "Demand intercept a",
              },
            },
            y: {
              title: {
                display: true,
                text:
                  language === "el"
                    ? "Σταθερός όρος προσφοράς c"
                    : "Supply intercept c",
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
          ? "Ο χάρτης ευαισθησίας δείχνει πώς επηρεάζεται η τιμή ισορροπίας από ταυτόχρονες μεταβολές στη ζήτηση και την προσφορά. Οι πιο έντονες περιοχές αντιστοιχούν σε υψηλότερες τιμές ισορροπίας."
          : "The sensitivity heatmap shows how equilibrium price responds to simultaneous changes in demand and supply conditions. Darker regions correspond to higher equilibrium prices."}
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
            <button onClick={exportResults}>
              {t.exportCsv}
            </button>

            <button onClick={exportPdfReport}>
              {t.exportPdf}
            </button>
          </div>
        </section>
      )}
    </>
  );
}

export default SupplyDemandModel;