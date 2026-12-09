import os

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.schemas import SupplyDemandInput, CournotInput, SolowInput, ISLMInput
from app.models.supply_demand import solve_supply_demand
from app.models.cournot import solve_cournot
from app.models.solow import solve_solow
from app.models.islm import solve_islm

app = FastAPI(
    title="Economic Equilibria API",
    version="1.0.0"
)

allowed_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]
if os.getenv("FRONTEND_URL"):
    allowed_origins.append(os.getenv("FRONTEND_URL").rstrip("/"))

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


@app.exception_handler(ValueError)
@app.exception_handler(ZeroDivisionError)
@app.exception_handler(OverflowError)
async def invalid_parameters_handler(request: Request, exc: Exception):
    # Invalid maths becomes a clean 400 instead of a 500 server error.
    return JSONResponse(status_code=400, content={"detail": "Invalid model parameters."})


@app.get("/")
def home():
    return {
        "message": "Economic Equilibria API is running"
    }


@app.post("/solve/supply-demand")
def solve_supply_demand_model(data: SupplyDemandInput):
    return solve_supply_demand(data.a, data.b, data.c, data.d)


@app.post("/solve/cournot")
def solve_cournot_model(data: CournotInput):
    return solve_cournot(data.a, data.b, data.c1, data.c2)


@app.post("/solve/solow")
def solve_solow_model(data: SolowInput):
    return solve_solow(
        data.A,
        data.alpha,
        data.s,
        data.delta,
        data.k0,
        data.periods
    )


@app.post("/solve/islm")
def solve_islm_model(data: ISLMInput):
    return solve_islm(
        data.C0,
        data.c,
        data.I0,
        data.i,
        data.G,
        data.M,
        data.P,
        data.k,
        data.h
    )