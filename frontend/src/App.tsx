import { useEffect, useState } from "react";
import { resolveAddress, suggestAddresses } from "./api";
import { AddressSearchForm } from "./components/AddressSearchForm";
import { ErrorMessage } from "./components/ErrorMessage";
import { ResultCard } from "./components/ResultCard";
import { ResolveResponse } from "./types";

const SAMPLE_ADDRESS = "346 PANORAMA AVENUE BATHURST";

export default function App() {
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [skipSuggestOnce, setSkipSuggestOnce] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ResolveResponse | null>(null);
  const dropdownOpen =
    address.trim().length >= 3 && (suggestionsLoading || suggestions.length > 0);

  useEffect(() => {
    if (skipSuggestOnce) {
      setSkipSuggestOnce(false);
      return;
    }

    if (address.trim().length < 3) {
      setSuggestions([]);
      return;
    }

    const timer = window.setTimeout(async () => {
      setSuggestionsLoading(true);
      const items = await suggestAddresses(address.trim().toUpperCase());
      setSuggestions(items);
      setSuggestionsLoading(false);
    }, 300);

    return () => window.clearTimeout(timer);
  }, [address]);

  async function onSubmit() {
    setError(null);
    setResult(null);

    if (!address.trim()) {
      setError("Please enter an address.");
      return;
    }

    setLoading(true);
    try {
      const data = await resolveAddress(address);
      setResult(data);
      setSuggestions([]);
    } catch (submitError) {
      if (submitError instanceof Error) {
        setError(submitError.message);
      } else {
        setError("Unexpected error occurred.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="container">
      <header>
        <h1>NSW Address Lookup</h1>
        <p>Lookup coordinates, suburb, and state electoral district from a NSW address.</p>
      </header>

      <AddressSearchForm
        address={address}
        suggestions={suggestions}
        dropdownOpen={dropdownOpen}
        loading={loading}
        suggestionsLoading={suggestionsLoading}
        onAddressChange={setAddress}
        onSelectSuggestion={(value) => {
          setAddress(value);
          setSuggestions([]);
          setSkipSuggestOnce(true);
        }}
        onSubmit={onSubmit}
        onUseSample={() => setAddress(SAMPLE_ADDRESS)}
      />

      {error ? <ErrorMessage message={error} /> : null}
      {result ? <ResultCard data={result} /> : null}
    </main>
  );
}
