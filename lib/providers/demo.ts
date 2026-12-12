import type { Provider } from "../quotes";
import { normalizePayoutQuote, normalizeRateQuote } from "./normalize";

const harbour = "Demo Harbour";
const baobab = "Demo Baobab";
const lagoon = "Demo Lagoon";
const northstar = "Demo Northstar";

export const demoProviders: readonly Provider[] = [
  {
    name: harbour,
    async getQuote(request) {
      return normalizeRateQuote(harbour, request, { rate: "1534.25", fee: "2.80" });
    },
  },
  {
    name: baobab,
    async getQuote(request) {
      const sendMinor = Math.round(request.amount * 100);
      const feeMinor = 175;
      const destinationMinor = Math.round((sendMinor - feeMinor) * 1518.6);
      return normalizePayoutQuote(baobab, request, { destinationMinor, feeMinor });
    },
  },
  {
    name: lagoon,
    async getQuote(request) {
      return normalizeRateQuote(lagoon, request, { rate: 1509, fee: 0 });
    },
  },
  {
    name: northstar,
    async getQuote(request) {
      return normalizeRateQuote(northstar, request, { rate: 1560, fee: null });
    },
  },
];
