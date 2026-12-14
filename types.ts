import type { Currency } from "./lib/money";
export type Kind = "income" | "expense";
export interface Transaction {
  id: string; title: string; amount: number; currency: Currency; kind: Kind;
  category: string; date: string; member: string; note?: string;
}
export interface Budget { id: string; category: string; limit: number; currency: Currency; period: "monthly"|"weekly"; }
