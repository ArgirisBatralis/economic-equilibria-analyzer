from pydantic import BaseModel


class SupplyDemandInput(BaseModel):
    a: float
    b: float
    c: float
    d: float


class CournotInput(BaseModel):
    a: float
    b: float
    c1: float
    c2: float


class SolowInput(BaseModel):
    A: float
    alpha: float
    s: float
    delta: float
    k0: float
    periods: int


class ISLMInput(BaseModel):
    C0: float
    c: float
    I0: float
    i: float
    G: float
    M: float
    P: float
    k: float
    h: float