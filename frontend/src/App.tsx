import { useState } from "react";
import SupplyDemandModel from "./components/SupplyDemandModel";
import CournotModel from "./components/CournotModel";
import SolowModel from "./components/SolowModel";
import ISLMModel from "./components/ISLMModel";
import ProjectInfo from "./components/ProjectInfo";
import { translations, type Language } from "./i18n/translations";
import "./App.css";

function App() {
  const [selectedModel, setSelectedModel] = useState("supply-demand");
  const [language, setLanguage] = useState<Language>("en");
  const [mainTab, setMainTab] = useState("home");

  const t = translations[language];

  return (
    <main className="container">
      <div className="language-switcher">
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value as Language)}
        >
          <option value="en">🇬🇧 English</option>
          <option value="el">🇬🇷 Ελληνικά</option>
        </select>
      </div>

      <header className="app-header">
        <h1>{t.appTitle}</h1>
        <p>{t.appSubtitle}</p>
      </header>

      <nav className="main-tabs">
        <button
          className={mainTab === "home" ? "main-tab active-main-tab" : "main-tab"}
          onClick={() => setMainTab("home")}
        >
          {language === "el" ? "Αρχική" : "Home"}
        </button>

        <button
          className={mainTab === "models" ? "main-tab active-main-tab" : "main-tab"}
          onClick={() => setMainTab("models")}
        >
          {language === "el" ? "Μοντέλα" : "Models"}
        </button>

        <button
          className={mainTab === "about" ? "main-tab active-main-tab" : "main-tab"}
          onClick={() => setMainTab("about")}
        >
          {language === "el" ? "Σχετικά" : "About"}
        </button>
      </nav>

      {mainTab === "home" && (
        <section className="card home-card">
          <h2>
            {language === "el"
              ? "Διαδραστική Πλατφόρμα Οικονομικών Ισορροπιών"
              : "Interactive Economic Equilibrium Platform"}
          </h2>

          <p>
            {language === "el"
              ? "Η εφαρμογή επιτρέπει την υπολογιστική ανάλυση και οπτικοποίηση διαφορετικών οικονομικών μοντέλων ισορροπίας μέσω διαδραστικών παραμέτρων και γραφημάτων."
              : "This application enables computational analysis and visualization of different economic equilibrium models through interactive parameters and charts."}
          </p>

          <div className="model-badges">
            <span>{language === "el" ? "Προσφορά–Ζήτηση" : "Supply–Demand"}</span>
            <span>Cournot</span>
            <span>Solow</span>
            <span>IS–LM</span>
          </div>

          <p>
            {language === "el"
              ? "Επιλέξτε την καρτέλα «Μοντέλα» για να αναλύσετε ισορροπίες, να μεταβάλετε παραμέτρους και να εξάγετε αποτελέσματα."
              : "Select the Models tab to analyze equilibria, adjust parameters, and export results."}
          </p>
        </section>
      )}

{mainTab === "models" && (
  <>
    <section className="card">
      <h2>{t.modelSelection}</h2>

      <div className="model-selector-grid">
        <div
          className={
            selectedModel === "supply-demand"
              ? "model-selector-card active-model-card"
              : "model-selector-card"
          }
          onClick={() => setSelectedModel("supply-demand")}
        >
          <h3>{language === "el" ? "Προσφορά–Ζήτηση" : "Supply–Demand"}</h3>
          <p>
            {language === "el"
              ? "Μικροοικονομική ισορροπία αγοράς"
              : "Market equilibrium"}
          </p>
        </div>

        <div
          className={
            selectedModel === "cournot"
              ? "model-selector-card active-model-card"
              : "model-selector-card"
          }
          onClick={() => setSelectedModel("cournot")}
        >
          <h3>Cournot</h3>
          <p>
            {language === "el"
              ? "Δυοπώλιο και Nash ισορροπία"
              : "Duopoly and Nash equilibrium"}
          </p>
        </div>

        <div
          className={
            selectedModel === "solow"
              ? "model-selector-card active-model-card"
              : "model-selector-card"
          }
          onClick={() => setSelectedModel("solow")}
        >
          <h3>Solow</h3>
          <p>
            {language === "el"
              ? "Οικονομική ανάπτυξη και steady state"
              : "Growth and steady state"}
          </p>
        </div>

        <div
          className={
            selectedModel === "islm"
              ? "model-selector-card active-model-card"
              : "model-selector-card"
          }
          onClick={() => setSelectedModel("islm")}
        >
          <h3>IS–LM</h3>
          <p>
            {language === "el"
              ? "Μακροοικονομική ισορροπία"
              : "Macroeconomic equilibrium"}
          </p>
        </div>
      </div>
    </section>

    {selectedModel === "supply-demand" && (
      <SupplyDemandModel language={language} />
    )}

    {selectedModel === "cournot" && (
      <CournotModel language={language} />
    )}

    {selectedModel === "solow" && (
      <SolowModel language={language} />
    )}

    {selectedModel === "islm" && (
      <ISLMModel language={language} />
    )}
  </>
)}

      {mainTab === "about" && <ProjectInfo language={language} />}
      <footer className="app-footer">
  <p>© 2026 Argiris Batralis. All rights reserved.</p>
</footer>
    </main>
  );
}

export default App;
