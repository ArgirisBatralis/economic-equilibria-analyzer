import { useEffect, useState } from "react";
import {
  Chart as ChartJS,
  LinearScale,
  PointElement,
  LineElement,
  CategoryScale,
  Tooltip,
  Legend,
  Title,
} from "chart.js";
import { Line } from "react-chartjs-2";
import { solveSolow } from "../services/api";
import type { SolowResult } from "../types/models";
import { exportToCsv } from "../utils/exportCsv";
import { exportPdf } from "../utils/exportPdf";
import Tabs from "./Tabs";
import { translations, type Language } from "../i18n/translations";

ChartJS.register(
  LinearScale,
  PointElement,
  LineElement,
  CategoryScale,
  Tooltip,
  Legend,
  Title
);

type SolowModelProps = {
  language: Language;
};

function SolowModel({ language }: SolowModelProps) {
  const t = translations[language];

  const [activeTab, setActiveTab] = useState("overview");

  const [A, setA] = useState(1);
  const [alpha, setAlpha] = useState(0.3);
  const [s, setS] = useState(0.25);
  const [delta, setDelta] = useState(0.1);
  const [k0, setK0] = useState(5);
  const [periods, setPeriods] = useState(50);
  const [shockA, setShockA] = useState(1.5);

  const [result, setResult] = useState<SolowResult | null>(null);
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
    id: "shock",
    label: language === "el" ? "Ανάλυση Τεχνολογικού Σοκ" : "Shock Analysis",
  },
  { id: "export", label: t.export },
];

  async function calculate() {
    try {
      setIsLoading(true);
      setError("");

      const data = await solveSolow(A, alpha, s, delta, k0, periods);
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
    setA(1);
    setAlpha(0.3);
    setS(0.25);
    setDelta(0.1);
    setK0(5);
    setPeriods(50);
  }

  function exportResults() {
    if (!result) return;

    exportToCsv(
      "solow_results.csv",
      result.time.map((time, index) => ({
        model: "Solow Growth Model",
        time,
        capital: result.capital[index],
        output: result.output[index],
        steady_state_capital: result.steady_state_k,
        steady_state_output: result.steady_state_y,
      }))
    );
  }

function exportPdfReport() {
  if (!result) return;

  exportPdf(
    language === "el"
      ? "Αναφορά Υποδείγματος Solow"
      : "Solow Growth Model Report",
    {
      [language === "el" ? "Επίπεδο τεχνολογίας A" : "Technology level A"]: A,
      [language === "el" ? "Μερίδιο κεφαλαίου α" : "Capital share alpha"]: alpha,
      [language === "el" ? "Ποσοστό αποταμίευσης s" : "Savings rate s"]: s,
      [language === "el" ? "Ποσοστό απόσβεσης δ" : "Depreciation rate delta"]: delta,
      [language === "el" ? "Αρχικό κεφάλαιο k₀" : "Initial capital k0"]: k0,
      [language === "el" ? "Χρονικές περίοδοι" : "Time periods"]: periods,
    },
    {
      [language === "el" ? "Κεφάλαιο σταθερής κατάστασης" : "Steady-state capital"]: result.steady_state_k,
      [language === "el" ? "Προϊόν σταθερής κατάστασης" : "Steady-state output"]: result.steady_state_y,
    },
    language === "el"
      ? "Η σταθερή κατάσταση επιτυγχάνεται όταν η επένδυση ισούται με την απόσβεση. Σε αυτό το σημείο το κεφάλαιο ανά εργαζόμενο παύει να μεταβάλλεται και το προϊόν σταθεροποιείται μακροχρόνια."
      : "The steady state occurs when investment equals depreciation. At this point, capital per worker stops changing and output stabilizes in the long run.",
    {
      language,
      subtitle:
        language === "el"
          ? "Υπολογιστική ανάλυση μακροχρόνιας οικονομικής μεγέθυνσης"
          : "Computational analysis of long-run economic growth",
      methodology:
        language === "el"
          ? "Το υπόδειγμα χρησιμοποιεί συνάρτηση παραγωγής Cobb-Douglas και δυναμική συσσώρευσης κεφαλαίου. Η σταθερή κατάσταση προκύπτει από τη συνθήκη επένδυση = απόσβεση."
          : "The model uses a Cobb-Douglas production function and capital accumulation dynamics. The steady state is derived from the condition investment = depreciation.",
    }
  );
}

  useEffect(() => {
    calculate();
  }, [A, alpha, s, delta, k0, periods]);

  const capitalChartData =
    result === null
      ? null
      : {
          labels: result.time,
          datasets: [
            {
              label: language === "el" ? "Κεφάλαιο ανά εργαζόμενο" : "Capital per worker",
              data: result.capital,
              borderWidth: 3,
              pointRadius: 0,
            },
            {
              label:
                language === "el"
                  ? "Κεφάλαιο σταθερής κατάστασης"
                  : "Steady-state capital",
              data: result.time.map(() => result.steady_state_k),
              borderWidth: 2,
              pointRadius: 0,
              borderDash: [6, 6],
            },
          ],
        };

        const solowSteadyCapital = ((s * A) / delta) ** (1 / (1 - alpha));
        const solowSteadyOutput = A * solowSteadyCapital ** alpha;

  const outputChartData =
    result === null
      ? null
      : {
          labels: result.time,
          datasets: [
            {
              label: language === "el" ? "Προϊόν ανά εργαζόμενο" : "Output per worker",
              data: result.output,
              borderWidth: 3,
              pointRadius: 0,
            },
            {
              label:
                language === "el"
                  ? "Προϊόν σταθερής κατάστασης"
                  : "Steady-state output",
              data: result.time.map(() => result.steady_state_y),
              borderWidth: 2,
              pointRadius: 0,
              borderDash: [6, 6],
            },
          ],
        };

        const savingsRates = [0.1, 0.2, 0.3, 0.4, 0.5];

const solowComparativeData = {
  labels: savingsRates,
  datasets: [
    {
      label:
        language === "el"
          ? "Κεφάλαιο σταθερής κατάστασης"
          : "Steady-state capital",
      data: savingsRates.map((savingRate) => {
        const steadyCapital = ((savingRate * A) / delta) ** (1 / (1 - alpha));
        return Number(steadyCapital.toFixed(4));
      }),
      borderWidth: 3,
      pointRadius: 4,
    },
    {
      label:
        language === "el"
          ? "Προϊόν σταθερής κατάστασης"
          : "Steady-state output",
      data: savingsRates.map((savingRate) => {
        const steadyCapital = ((savingRate * A) / delta) ** (1 / (1 - alpha));
        const steadyOutput = A * steadyCapital ** alpha;
        return Number(steadyOutput.toFixed(4));
      }),
      borderColor: "#2563eb",
      backgroundColor: "#2563eb",         
      borderWidth: 3,
      pointRadius: 4,
    },
  ],
};

const shockAnalysis = (() => {
  const baselineCapital = ((s * A) / delta) ** (1 / (1 - alpha));
  const baselineOutput = A * baselineCapital ** alpha;

  const shockCapital = ((s * shockA) / delta) ** (1 / (1 - alpha));
  const shockOutput = shockA * shockCapital ** alpha;

  const capitalChange =
    ((shockCapital - baselineCapital) / baselineCapital) * 100;

  const outputChange =
    ((shockOutput - baselineOutput) / baselineOutput) * 100;

  return {
    baselineCapital: Number(baselineCapital.toFixed(4)),
    baselineOutput: Number(baselineOutput.toFixed(4)),
    shockCapital: Number(shockCapital.toFixed(4)),
    shockOutput: Number(shockOutput.toFixed(4)),
    capitalChange: Number(capitalChange.toFixed(2)),
    outputChange: Number(outputChange.toFixed(2)),
  };
})();

const shockChartData = {
  labels:
    language === "el"
      ? ["Αρχικό", "Μετά το σοκ"]
      : ["Baseline", "After shock"],
  datasets: [
    {
      label:
        language === "el"
          ? "Κεφάλαιο σταθερής κατάστασης"
          : "Steady-state capital",
      data: [shockAnalysis.baselineCapital, shockAnalysis.shockCapital],
      borderWidth: 3,
      pointRadius: 4,
    },
    {
      label:
        language === "el"
          ? "Προϊόν σταθερής κατάστασης"
          : "Steady-state output",
      data: [shockAnalysis.baselineOutput, shockAnalysis.shockOutput],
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
                {language === "el" ? "Συνάρτηση Παραγωγής:" : "Production Function:"}
              </strong>{" "}
              Y = AKᵅ
            </p>

            <p>
              <strong>
                {language === "el" ? "Συσσώρευση Κεφαλαίου:" : "Capital Accumulation:"}
              </strong>{" "}
              Kₜ₊₁ = sYₜ + (1 - δ)Kₜ
            </p>

            <p>
              <strong>
                {language === "el" ? "Προϊόν ανά εργαζόμενο:" : "Output per Worker:"}
              </strong>{" "}
              y = Akᵅ
            </p>

            <p>
              <strong>
                {language === "el"
                  ? "Συνθήκη Σταθερής Κατάστασης:"
                  : "Steady-State Condition:"}
              </strong>{" "}
              {language === "el" ? "επένδυση = απόσβεση" : "investment = depreciation"}
            </p>

            <p>
              <strong>
                {language === "el"
                  ? "Κεφάλαιο Σταθερής Κατάστασης:"
                  : "Steady-State Capital:"}
              </strong>{" "}
              k* = ((sA) / δ)^(1 / (1 - α))
            </p>
          </section>

          <section className="card">
            <h2>
              {language === "el" ? "Οικονομική Ερμηνεία" : "Economic Interpretation"}
            </h2>
            <p>
              {language === "el"
                ? "Το υπόδειγμα Solow περιγράφει πώς η συσσώρευση κεφαλαίου, η αποταμίευση, η απόσβεση και η τεχνολογία καθορίζουν το μακροχρόνιο επίπεδο προϊόντος."
                : "The Solow model describes how capital accumulation, savings, depreciation, and technology determine long-run output."}
            </p>
            <p>
              {language === "el"
                ? "Η σταθερή κατάσταση επιτυγχάνεται όταν η επένδυση ισούται με την απόσβεση, με αποτέλεσμα το κεφάλαιο ανά εργαζόμενο να παύει να μεταβάλλεται."
                : "The steady state occurs when investment is exactly equal to depreciation, so capital per worker stops changing over time."}
            </p>
          </section>
        </>
      )}

      {activeTab === "assumptions" && (
  <section className="card">
    <h2>
      {language === "el"
        ? "Υποθέσεις Υποδείγματος Solow"
        : "Solow Model Assumptions"}
    </h2>

    <ul className="assumptions-list">
      <li>
        {language === "el"
          ? "Η οικονομία είναι κλειστή χωρίς διεθνές εμπόριο."
          : "The economy is closed with no international trade."}
      </li>

      <li>
        {language === "el"
          ? "Το ποσοστό αποταμίευσης παραμένει σταθερό."
          : "The savings rate remains constant."}
      </li>

      <li>
        {language === "el"
          ? "Η τεχνολογία θεωρείται εξωγενής."
          : "Technology is exogenous."}
      </li>

      <li>
        {language === "el"
          ? "Το ποσοστό απόσβεσης του κεφαλαίου είναι σταθερό."
          : "The depreciation rate of capital is constant."}
      </li>

      <li>
        {language === "el"
          ? "Υπάρχουν φθίνουσες αποδόσεις ως προς το κεφάλαιο."
          : "There are diminishing returns to capital."}
      </li>

      <li>
        {language === "el"
          ? "Η οικονομία συγκλίνει σε μια μακροχρόνια σταθερή κατάσταση."
          : "The economy converges toward a long-run steady state."}
      </li>
    </ul>
  </section>
)}

      {activeTab === "parameters" && (
        <section className="card">
          <h2>
            {language === "el"
              ? "Παράμετροι Υποδείγματος Solow"
              : "Solow Growth Model Parameters"}
          </h2>

          <label>
            {language === "el" ? "Επίπεδο τεχνολογίας A" : "Technology level A"}: {A}
            <input
              type="range"
              min="0.5"
              max="5"
              step="0.1"
              value={A}
              onChange={(e) => setA(Number(e.target.value))}
            />
          </label>

          <label>
            {language === "el" ? "Μερίδιο κεφαλαίου α" : "Capital share α"}: {alpha}
            <input
              type="range"
              min="0.1"
              max="0.9"
              step="0.05"
              value={alpha}
              onChange={(e) => setAlpha(Number(e.target.value))}
            />
          </label>

          <label>
            {language === "el" ? "Ποσοστό αποταμίευσης s" : "Savings rate s"}: {s}
            <input
              type="range"
              min="0.05"
              max="0.8"
              step="0.05"
              value={s}
              onChange={(e) => setS(Number(e.target.value))}
            />
          </label>

          <label>
            {language === "el" ? "Ποσοστό απόσβεσης δ" : "Depreciation rate δ"}: {delta}
            <input
              type="range"
              min="0.02"
              max="0.5"
              step="0.02"
              value={delta}
              onChange={(e) => setDelta(Number(e.target.value))}
            />
          </label>

          <label>
            {language === "el" ? "Αρχικό κεφάλαιο k₀" : "Initial capital k₀"}: {k0}
            <input
              type="range"
              min="1"
              max="50"
              value={k0}
              onChange={(e) => setK0(Number(e.target.value))}
            />
          </label>

          <label>
            {language === "el" ? "Χρονικές περίοδοι" : "Time periods"}: {periods}
            <input
              type="range"
              min="10"
              max="100"
              value={periods}
              onChange={(e) => setPeriods(Number(e.target.value))}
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
      ? "Αποτελέσματα Σταθερής Κατάστασης Solow"
      : "Solow Steady-State Results"}
  </h2>

  <div className="kpi-grid">
    <div className="kpi-card">
      <span>{language === "el" ? "Κεφάλαιο Σταθερής Κατάστασης" : "Steady-State Capital"}</span>
      <strong>{result.steady_state_k}</strong>
    </div>

    <div className="kpi-card">
      <span>{language === "el" ? "Προϊόν Σταθερής Κατάστασης" : "Steady-State Output"}</span>
      <strong>{result.steady_state_y}</strong>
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
            ? "Η σταθερή κατάσταση δείχνει το μακροχρόνιο επίπεδο κεφαλαίου και προϊόντος προς το οποίο συγκλίνει η οικονομία."
            : "The steady state indicates the long-run level of capital and output toward which the economy converges."}
        </li>

        <li>
          {result.steady_state_k > 5
            ? language === "el"
              ? "Το κεφάλαιο σταθερής κατάστασης είναι σχετικά υψηλό σε σχέση με την αρχική τιμή αναφοράς."
              : "Steady-state capital is relatively high compared with the reference initial level."
            : language === "el"
            ? "Το κεφάλαιο σταθερής κατάστασης είναι σχετικά χαμηλό σε σχέση με την αρχική τιμή αναφοράς."
            : "Steady-state capital is relatively low compared with the reference initial level."}
        </li>

        <li>
          {language === "el"
            ? "Η αύξηση του ποσοστού αποταμίευσης ή της τεχνολογίας τείνει να αυξάνει τη σταθερή κατάσταση."
            : "An increase in the savings rate or technology tends to raise the steady state."}
        </li>

        <li>
          {language === "el"
            ? "Η απόσβεση περιορίζει τη συσσώρευση κεφαλαίου και μειώνει το μακροχρόνιο επίπεδο ισορροπίας."
            : "Depreciation limits capital accumulation and reduces the long-run equilibrium level."}
        </li>
      </ul>
    </section>
  </>
)}

      {activeTab === "derivation" && (
  <section className="card formula-card">
    <h2>
      {language === "el"
        ? "Μαθηματική Παράγωγη Solow"
        : "Solow Mathematical Derivation"}
    </h2>

    <p>
      <strong>
        {language === "el" ? "Συνάρτηση Παραγωγής" : "Production Function"}
      </strong>
    </p>

    <p>Y = AKᵅ</p>

    <p>
      Y = {A}K^{alpha}
    </p>

    <hr />

    <p>
      <strong>
        {language === "el"
          ? "Εξίσωση Συσσώρευσης Κεφαλαίου"
          : "Capital Accumulation Equation"}
      </strong>
    </p>

    <p>Kₜ₊₁ = sYₜ + (1 - δ)Kₜ</p>

    <p>
      Kₜ₊₁ = {s}Yₜ + (1 - {delta})Kₜ
    </p>

    <hr />

    <p>
      <strong>
        {language === "el"
          ? "Συνθήκη Σταθερής Κατάστασης"
          : "Steady-State Condition"}
      </strong>
    </p>

    <p>
      {language === "el"
        ? "Στη σταθερή κατάσταση, η επένδυση ισούται με την απόσβεση."
        : "In steady state, investment equals depreciation."}
    </p>

    <p>sAkᵅ = δk</p>

    <p>
      {s} × {A} × k^{alpha} = {delta} × k
    </p>

    <hr />

    <p>
      <strong>
        {language === "el"
          ? "Κεφάλαιο Σταθερής Κατάστασης"
          : "Steady-State Capital"}
      </strong>
    </p>

    <p>k* = ((sA) / δ)^(1 / (1 - α))</p>

    <p>
      k* = (({s} × {A}) / {delta})^(1 / (1 - {alpha}))
    </p>

    <p>
      k* = {solowSteadyCapital.toFixed(4)}
    </p>

    <hr />

    <p>
      <strong>
        {language === "el"
          ? "Προϊόν Σταθερής Κατάστασης"
          : "Steady-State Output"}
      </strong>
    </p>

    <p>y* = A(k*)ᵅ</p>

    <p>
      y* = {A} × ({solowSteadyCapital.toFixed(4)})^{alpha}
    </p>

    <p>
      y* = {solowSteadyOutput.toFixed(4)}
    </p>
  </section>
)}

      {activeTab === "visualization" &&
  result &&
  capitalChartData &&
  outputChartData &&
  !error && (
    <>
      <section className="card">
        <h2>{language === "el" ? "Δυναμική Κεφαλαίου" : "Capital Dynamics"}</h2>
        <Line
          data={capitalChartData}
          options={{
            responsive: true,
            plugins: {
              title: {
                display: true,
                text:
                  language === "el"
                    ? "Σύγκλιση Κεφαλαίου προς τη Σταθερή Κατάσταση"
                    : "Capital Convergence to Steady State",
              },
              legend: {
                display: true,
              },
            },
            scales: {
              x: {
                title: {
                  display: true,
                  text: language === "el" ? "Χρόνος" : "Time",
                },
              },
              y: {
                title: {
                  display: true,
                  text:
                    language === "el"
                      ? "Κεφάλαιο ανά εργαζόμενο"
                      : "Capital per worker",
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
            ? "Το γράφημα δείχνει πώς το κεφάλαιο ανά εργαζόμενο εξελίσσεται με την πάροδο του χρόνου και συγκλίνει προς τη σταθερή κατάσταση. Η σύγκλιση αντανακλά τη σταδιακή εξισορρόπηση μεταξύ επένδυσης και απόσβεσης."
            : "The chart shows how capital per worker evolves over time and converges toward the steady state. This convergence reflects the gradual balance between investment and depreciation."}
        </p>
      </section>

      <section className="card">
        <h2>{language === "el" ? "Δυναμική Προϊόντος" : "Output Dynamics"}</h2>
        <Line
          data={outputChartData}
          options={{
            responsive: true,
            plugins: {
              title: {
                display: true,
                text:
                  language === "el"
                    ? "Σύγκλιση Προϊόντος προς τη Σταθερή Κατάσταση"
                    : "Output Convergence to Steady State",
              },
              legend: {
                display: true,
              },
            },
            scales: {
              x: {
                title: {
                  display: true,
                  text: language === "el" ? "Χρόνος" : "Time",
                },
              },
              y: {
                title: {
                  display: true,
                  text:
                    language === "el"
                      ? "Προϊόν ανά εργαζόμενο"
                      : "Output per worker",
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
            ? "Το γράφημα δείχνει την πορεία του προϊόντος ανά εργαζόμενο. Καθώς το κεφάλαιο συγκλίνει στη σταθερή κατάσταση, το προϊόν σταθεροποιείται επίσης λόγω των φθινουσών αποδόσεων του κεφαλαίου."
            : "The chart shows the path of output per worker. As capital converges to its steady state, output also stabilizes because of diminishing returns to capital."}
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
          ? "Το γράφημα δείχνει πώς μεταβάλλονται το κεφάλαιο και το προϊόν σταθερής κατάστασης όταν αλλάζει το ποσοστό αποταμίευσης."
          : "The chart shows how steady-state capital and output change when the savings rate changes."}
      </p>

      <Line
        data={solowComparativeData}
        options={{
          responsive: true,
          plugins: {
            title: {
              display: true,
              text:
                language === "el"
                  ? "Επίδραση του Ποσοστού Αποταμίευσης στη Σταθερή Κατάσταση"
                  : "Effect of Savings Rate on Steady State",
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
                    ? "Ποσοστό αποταμίευσης s"
                    : "Savings rate s",
              },
            },
            y: {
              title: {
                display: true,
                text:
                  language === "el"
                    ? "Κεφάλαιο / Προϊόν"
                    : "Capital / Output",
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
          ? "Η αύξηση του ποσοστού αποταμίευσης αυξάνει την επένδυση και οδηγεί σε υψηλότερα επίπεδα κεφαλαίου και προϊόντος στη σταθερή κατάσταση. Ωστόσο, λόγω φθινουσών αποδόσεων, τα οφέλη αυξάνονται με μειούμενο ρυθμό."
          : "An increase in the savings rate raises investment and leads to higher steady-state capital and output. However, because of diminishing returns, the gains increase at a decreasing rate."}
      </p>
    </section>
  </>
)}

{activeTab === "shock" && (
  <>
    <section className="card">
      <h2>
        {language === "el"
          ? "Ανάλυση Τεχνολογικού Σοκ"
          : "Technology Shock Analysis"}
      </h2>

      <p>
        {language === "el"
          ? "Η ανάλυση εξετάζει πώς ένα εξωγενές τεχνολογικό σοκ μεταβάλλει το κεφάλαιο και το προϊόν σταθερής κατάστασης."
          : "The analysis examines how an exogenous technology shock changes steady-state capital and output."}
      </p>

      <label>
        {language === "el"
          ? "Νέο επίπεδο τεχνολογίας A μετά το τεχνολογικό σοκ"
          : "New technology level A after shock"}
        : {shockA}
        <input
          type="range"
          min="0.5"
          max="5"
          step="0.1"
          value={shockA}
          onChange={(e) => setShockA(Number(e.target.value))}
        />
      </label>
    </section>

    <section className="card result">
      <h2>
        {language === "el"
          ? "Αποτελέσματα Τεχνολογικού Σοκ"
          : "Shock Results"}
      </h2>

      <p>
        <strong>
          {language === "el"
            ? "Αρχικό κεφάλαιο σταθερής κατάστασης:"
            : "Baseline steady-state capital:"}
        </strong>{" "}
        {shockAnalysis.baselineCapital}
      </p>

      <p>
        <strong>
          {language === "el"
            ? "Κεφάλαιο μετά το τεχνολογικό σοκ:"
            : "Steady-state capital after shock:"}
        </strong>{" "}
        {shockAnalysis.shockCapital}
      </p>

      <p>
        <strong>
          {language === "el"
            ? "Μεταβολή κεφαλαίου:"
            : "Capital change:"}
        </strong>{" "}
        {shockAnalysis.capitalChange}%
      </p>

      <p>
        <strong>
          {language === "el"
            ? "Αρχικό προϊόν σταθερής κατάστασης:"
            : "Baseline steady-state output:"}
        </strong>{" "}
        {shockAnalysis.baselineOutput}
      </p>

      <p>
        <strong>
          {language === "el"
            ? "Προϊόν μετά το τεχνολογικό σοκ:"
            : "Steady-state output after shock:"}
        </strong>{" "}
        {shockAnalysis.shockOutput}
      </p>

      <p>
        <strong>
          {language === "el"
            ? "Μεταβολή προϊόντος:"
            : "Output change:"}
        </strong>{" "}
        {shockAnalysis.outputChange}%
      </p>
    </section>

    <section className="card">
      <h2>
        {language === "el"
          ? "Οπτικοποίηση Τεχνολογικού Σοκ"
          : "Shock Visualization"}
      </h2>

      <Line
        data={shockChartData}
        options={{
          responsive: true,
          plugins: {
            title: {
              display: true,
              text:
                language === "el"
                  ? "Επίδραση Τεχνολογικού Σοκ"
                  : "Effect of Technology Shock",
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
                    ? "Κεφάλαιο / Προϊόν"
                    : "Capital / Output",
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
          ? "Ένα θετικό τεχνολογικό σοκ αυξάνει την παραγωγικότητα και μετατοπίζει τη μακροχρόνια ισορροπία προς υψηλότερα επίπεδα κεφαλαίου και προϊόντος. Αυτό δείχνει τον ρόλο της τεχνολογίας στη μακροχρόνια οικονομική μεγέθυνση."
          : "A positive technology shock raises productivity and shifts the long-run equilibrium toward higher capital and output levels. This illustrates the role of technology in long-run economic growth."}
      </p>
    </section>
  </>
)}

      {activeTab === "export" && result && !error && (
        <section className="card result">
          <h2>{language === "el" ? "Εξαγωγή Αποτελεσμάτων" : "Export Results"}</h2>
          <p>
            {language === "el"
              ? "Μπορείτε να εξαγάγετε τη χρονική εξέλιξη του κεφαλαίου και του προϊόντος σε αρχείο CSV."
              : "You can export the time path of capital and output to a CSV file."}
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

export default SolowModel;