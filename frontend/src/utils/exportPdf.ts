type ExportPdfLanguage = "en" | "el";

type ExportPdfOptions = {
  language?: ExportPdfLanguage;
  subtitle?: string;
  methodology?: string;
};

export function exportPdf(
  title: string,
  parameters: Record<string, string | number>,
  results: Record<string, string | number>,
  interpretation: string,
  options: ExportPdfOptions = {}
) {
  const language = options.language ?? "en";

  const labels = {
    parameters: language === "el" ? "Παράμετροι" : "Parameters",
    results: language === "el" ? "Αποτελέσματα" : "Results",
    interpretation: language === "el" ? "Ερμηνεία" : "Interpretation",
    methodology: language === "el" ? "Μεθοδολογία" : "Methodology",
    generated: language === "el" ? "Δημιουργήθηκε" : "Generated",
  };

  const html = `
    <!DOCTYPE html>
    <html lang="${language}">
      <head>
        <meta charset="UTF-8" />
        <title>${title}</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            padding: 42px;
            color: #1f2937;
            line-height: 1.6;
          }

          .report-header {
            border-bottom: 4px solid #97cc7f;
            padding-bottom: 18px;
            margin-bottom: 30px;
          }

          h1 {
            margin: 0;
            color: #49633c;
            font-size: 28px;
          }

          .subtitle {
            margin-top: 8px;
            color: #6b7280;
            font-size: 15px;
          }

          h2 {
            margin-top: 30px;
            color: #49633c;
            border-bottom: 1px solid #d1d5db;
            padding-bottom: 6px;
            font-size: 20px;
          }

          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 12px;
          }

          td {
            padding: 10px;
            border-bottom: 1px solid #e5e7eb;
          }

          td:first-child {
            width: 55%;
            color: #374151;
          }

          td:last-child {
            font-weight: 700;
            color: #111827;
            text-align: right;
          }

          .text-block {
            background: #f8fafc;
            border-left: 5px solid #97cc7f;
            padding: 16px 18px;
            border-radius: 10px;
            margin-top: 12px;
          }

          .footer {
            margin-top: 44px;
            padding-top: 14px;
            border-top: 1px solid #e5e7eb;
            font-size: 13px;
            color: #6b7280;
          }

          @media print {
            body {
              padding: 28px;
            }

            button {
              display: none;
            }
          }
        </style>
      </head>

      <body>
        <div class="report-header">
          <h1>${title}</h1>
          ${
            options.subtitle
              ? `<div class="subtitle">${options.subtitle}</div>`
              : ""
          }
        </div>

        <h2>${labels.parameters}</h2>
        <table>
          ${Object.entries(parameters)
            .map(
              ([key, value]) => `
                <tr>
                  <td>${key}</td>
                  <td>${value}</td>
                </tr>
              `
            )
            .join("")}
        </table>

        <h2>${labels.results}</h2>
        <table>
          ${Object.entries(results)
            .map(
              ([key, value]) => `
                <tr>
                  <td>${key}</td>
                  <td>${value}</td>
                </tr>
              `
            )
            .join("")}
        </table>

        <h2>${labels.interpretation}</h2>
        <div class="text-block">
          ${interpretation}
        </div>

        ${
          options.methodology
            ? `
              <h2>${labels.methodology}</h2>
              <div class="text-block">
                ${options.methodology}
              </div>
            `
            : ""
        }

        <div class="footer">
          ${labels.generated}: ${new Date().toLocaleString()}
        </div>

        <script>
          window.onload = function () {
            window.print();
          };
        </script>
      </body>
    </html>
  `;

  const reportWindow = window.open("", "_blank");

  if (!reportWindow) {
    alert(
      language === "el"
        ? "Παρακαλώ επιτρέψτε τα αναδυόμενα παράθυρα για την εξαγωγή PDF."
        : "Please allow popups to export the PDF report."
    );
    return;
  }

  reportWindow.document.open();
  reportWindow.document.write(html);
  reportWindow.document.close();
}