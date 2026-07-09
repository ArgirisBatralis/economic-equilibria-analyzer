export type SupplyDemandResult = {
  price: number;
  quantity: number;
  prices: number[];
  demand: number[];
  supply: number[];
  consumer_surplus: number;
  producer_surplus: number;
  total_surplus: number;
  maximum_willingness_to_pay: number;
  minimum_supply_price: number;
};

export type CournotResult = {
  q1: number;
  q2: number;
  total_quantity: number;
  price: number;
  profit1: number;
  profit2: number;
  q_values: number[];
  firm1_reaction: number[];
  firm2_reaction: number[];
};

export type SolowResult = {
  steady_state_k: number;
  steady_state_y: number;
  time: number[];
  capital: number[];
  output: number[];
};

export type ISLMResult = {
  income: number;
  interest_rate: number;
  y_values: number[];
  is_curve: number[];
  lm_curve: number[];
};