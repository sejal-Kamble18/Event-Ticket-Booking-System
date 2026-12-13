import { createContext, useContext } from "react";
import type { CountryCode } from "./countries";

export type CountryContextValue = {
  countryCode: CountryCode;
  setCountryCode: (code: CountryCode) => void;
};
export const CountryContext = createContext<CountryContextValue | null>(null);

export function useCountry() {
  const value = useContext(CountryContext);
  if (!value) throw new Error("useCountry must be used within CountryProvider");
  return value;
}
