const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

async function postData(endpoint: string, body: object) {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      throw new Error("Backend returned an error.");
    }

    return await response.json();
  } catch {
    throw new Error(
      "Backend connection error. Please make sure FastAPI is running."
    );
  }
}

export async function solveSupplyDemand(a: number, b: number, c: number, d: number) {
  return postData("/solve/supply-demand", { a, b, c, d });
}

export async function solveCournot(a: number, b: number, c1: number, c2: number) {
  return postData("/solve/cournot", { a, b, c1, c2 });
}

export async function solveSolow(
  A: number,
  alpha: number,
  s: number,
  delta: number,
  k0: number,
  periods: number
) {
  return postData("/solve/solow", { A, alpha, s, delta, k0, periods });
}

export async function solveISLM(
  C0: number,
  c: number,
  I0: number,
  i: number,
  G: number,
  M: number,
  P: number,
  k: number,
  h: number
) {
  return postData("/solve/islm", { C0, c, I0, i, G, M, P, k, h });
}