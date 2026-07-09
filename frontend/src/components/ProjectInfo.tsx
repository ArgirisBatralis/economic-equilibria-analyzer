import type { Language } from "../i18n/translations";

type ProjectInfoProps = {
  language: Language;
};

function ProjectInfo({ language }: ProjectInfoProps) {
  const isGreek = language === "el";

  return (
    <section className="card project-info">
      <h3>{isGreek ? "Σχετικά με την Εφαρμογή" : "About the Application"}</h3>

      <p>
        {isGreek
          ? "Η εφαρμογή υποστηρίζει την υπολογιστική ανάλυση και τη διαδραστική οπτικοποίηση οικονομικών ισορροπιών. Ο χρήστης μπορεί να επιλέγει διαφορετικά οικονομικά μοντέλα, να μεταβάλλει παραμέτρους σε πραγματικό χρόνο και να παρατηρεί πώς αλλάζουν τα αποτελέσματα ισορροπίας."
          : "This web application supports the computational analysis and interactive visualization of economic equilibria. Users can select different economic models, adjust parameters in real time, and observe how equilibrium outcomes change."}
      </p>

      <h3>{isGreek ? "Υποστηριζόμενα Μοντέλα" : "Supported Models"}</h3>

      <div className="model-badges">
        <span>{isGreek ? "Προσφορά–Ζήτηση" : "Supply–Demand"}</span>
        <span>Cournot</span>
        <span>Solow</span>
        <span>IS–LM</span>
      </div>

      <h3>{isGreek ? "Μεθοδολογία" : "Methodology"}</h3>

      <p>
        {isGreek
          ? "Το backend υλοποιείται με FastAPI και Python, όπου επιλύονται τα οικονομικά μοντέλα υπολογιστικά. Το frontend υλοποιείται με React και TypeScript, παρέχοντας διαδραστικούς ελέγχους, γραφήματα και εξαγωγή αποτελεσμάτων."
          : "The backend is implemented with FastAPI and Python, where economic models are solved computationally. The frontend is implemented with React and TypeScript, providing interactive controls, charts, and result export."}
      </p>

      <h3>{isGreek ? "Σκοπός" : "Purpose"}</h3>

      <p>
        {isGreek
          ? "Σκοπός της εφαρμογής είναι να αποτελέσει ένα εκπαιδευτικό και αναλυτικό εργαλείο για τη μελέτη οικονομικών ισορροπιών μέσω υπολογιστικών μεθόδων και διαδραστικής οπτικοποίησης."
          : "The purpose of the application is to serve as an educational and analytical tool for studying economic equilibria through computational methods and interactive visualization."}
      </p>
    </section>
  );
}

export default ProjectInfo;