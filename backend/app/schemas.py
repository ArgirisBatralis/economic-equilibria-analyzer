from pydantic import BaseModel, ConfigDict, Field

# Server-side limits. They are intentionally much wider than the sliders in the
# UI, so normal use is never affected, but they stop crafted requests from
# making the API do huge amounts of work or crash on invalid maths.
LIMIT = 1_000_000


class StrictModel(BaseModel):
    # Reject NaN / Infinity values in every model.
    model_config = ConfigDict(allow_inf_nan=False)


class SupplyDemandInput(StrictModel):
    a: float = Field(ge=-LIMIT, le=LIMIT)
    b: float = Field(gt=0, le=LIMIT)
    c: float = Field(ge=-LIMIT, le=LIMIT)
    d: float = Field(gt=0, le=LIMIT)


class CournotInput(StrictModel):
    a: float = Field(ge=0, le=LIMIT)
    b: float = Field(gt=0, le=LIMIT)
    c1: float = Field(ge=0, le=LIMIT)
    c2: float = Field(ge=0, le=LIMIT)


class SolowInput(StrictModel):
    A: float = Field(gt=0, le=100)
    alpha: float = Field(gt=0, lt=1)
    s: float = Field(gt=0, lt=1)
    delta: float = Field(gt=0, lt=1)
    k0: float = Field(gt=0, le=LIMIT)
    periods: int = Field(ge=1, le=500)


class ISLMInput(StrictModel):
    C0: float = Field(ge=0, le=LIMIT)
    c: float = Field(gt=0, lt=1)
    I0: float = Field(ge=0, le=LIMIT)
    i: float = Field(gt=0, le=LIMIT)
    G: float = Field(ge=0, le=LIMIT)
    M: float = Field(ge=0, le=LIMIT)
    P: float = Field(gt=0, le=LIMIT)
    k: float = Field(gt=0, le=LIMIT)
    h: float = Field(gt=0, le=LIMIT)
