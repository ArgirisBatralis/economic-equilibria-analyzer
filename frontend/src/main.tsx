import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { Chart as ChartJS } from "chart.js";

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

ChartJS.defaults.color = "#374151";
ChartJS.defaults.font.family = "Arial, sans-serif";
ChartJS.defaults.font.size = 13;

ChartJS.defaults.plugins.legend.labels.usePointStyle = true;
ChartJS.defaults.plugins.legend.labels.boxWidth = 10;

ChartJS.defaults.elements.line.borderWidth = 3;
ChartJS.defaults.elements.line.tension = 0.25;

ChartJS.defaults.elements.point.radius = 4;
ChartJS.defaults.elements.point.hoverRadius = 6;

ChartJS.defaults.scale.grid.color = "rgba(55, 65, 81, 0.12)";
ChartJS.defaults.scale.ticks.color = "#4b5563";

ChartJS.defaults.datasets.line.borderColor = "#97cc7f";
ChartJS.defaults.datasets.line.backgroundColor = "#97cc7f";

ChartJS.defaults.datasets.bar.backgroundColor = "#97cc7f";
ChartJS.defaults.datasets.bar.borderColor = "#5f8f4e";

ChartJS.defaults.datasets.scatter.borderColor = "#97cc7f";
ChartJS.defaults.datasets.scatter.backgroundColor = "#97cc7f";