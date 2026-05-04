import { useEffect, useState } from "react";
import { resolveAddress, suggestAddresses } from "./api";
import { AddressSearchForm } from "./components/AddressSearchForm";
import { ErrorMessage } from "./components/ErrorMessage";
import { ResultCard } from "./components/ResultCard";
import { ApiClientError, ResolveResponse } from "./types";

const SAMPLE_ADDRESS = "346 PANORAMA AVENUE BATHURST";

export default function App() {
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [skipSuggestOnce, setSkipSuggestOnce] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorJson, setErrorJson] = useState<string | null>(null);
  const [resultStatusCode, setResultStatusCode] = useState<number | null>(null);
  const [result, setResult] = useState<ResolveResponse | null>(null);
  const hasSuggestQuery = address.trim().length >= 3;
  const dropdownOpen = hasSuggestQuery && (suggestionsLoading || suggestions.length > 0);

  useEffect(() => {
    if (skipSuggestOnce) {
      setSkipSuggestOnce(false);
      return;
    }

    if (address.trim().length < 3) {
      setSuggestions([]);
      return;
    }

    let active = true;
    const timer = window.setTimeout(async () => {
      setSuggestionsLoading(true);
      try {
        const items = await suggestAddresses(address.trim().toUpperCase());
        if (active) {
          setSuggestions(items);
        }
      } catch {
        if (active) {
          setSuggestions([]);
        }
      } finally {
        if (active) {
          setSuggestionsLoading(false);
        }
      }
    }, 300);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [address]);

  async function onSubmit() {
    setError(null);
    setErrorJson(null);
    setResultStatusCode(null);
    setResult(null);

    if (!address.trim()) {
      setError("Please enter an address.");
      return;
    }

    setLoading(true);
    try {
      const response = await resolveAddress(address);
      setResult(response.data);
      setResultStatusCode(response.statusCode);
      setSuggestions([]);
    } catch (submitError) {
      const typedError = submitError as ApiClientError;
      setError(typedError?.message ?? "Unexpected error occurred.");
      const errorPayload =
        typedError?.payload ?? { message: typedError?.message ?? "Unexpected error occurred." };
      const envelope = {
        statusCode: typedError?.statusCode ?? null,
        body: errorPayload,
      };
      setErrorJson(JSON.stringify(envelope, null, 2));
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

      {error ? <ErrorMessage message={error} json={errorJson} /> : null}
      {result ? <ResultCard data={result} statusCode={resultStatusCode} /> : null}
    </main>
  );
}
