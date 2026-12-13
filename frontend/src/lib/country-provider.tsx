import { type PropsWithChildren, useMemo, useState } from "react";
import { countries, type CountryCode } from "./countries";
import { CountryContext, type CountryContextValue } from "./country-context";

const countryStorageKey = "event-booking-system.country";

function isCountryCode(value: string | null): value is CountryCode {
  return countries.some((country) => country.code === value);
}

export function CountryProvider({ children }: PropsWithChildren) {
  const [countryCode, setCountry] = useState<CountryCode>(() => {
    const stored = localStorage.getItem(countryStorageKey);
    return isCountryCode(stored) ? stored : "IN";
  });

  const value = useMemo<CountryContextValue>(
    () => ({
      countryCode,
      setCountryCode: (code) => {
        localStorage.setItem(countryStorageKey, code);
        setCountry(code);
      },
    }),
    [countryCode],
  );

  return (
    <CountryContext.Provider value={value}>{children}</CountryContext.Provider>
  );
}
