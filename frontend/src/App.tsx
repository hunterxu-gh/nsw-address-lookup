import { useState } from "react";
import { resolveAddress } from "./api";
import { AddressSearchForm } from "./components/AddressSearchForm";
import { ErrorMessage } from "./components/ErrorMessage";
import { ResultCard } from "./components/ResultCard";
import { ResolveResponse } from "./types";

const SAMPLE_ADDRESS = "346 PANORAMA AVENUE BATHURST";

export default function App() {
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ResolveResponse | null>(null);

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
        <h1>NSW Address Context Resolver</h1>
        <p>Resolve coordinates, suburb, and state electoral district from an NSW address.</p>
      </header>

      <AddressSearchForm
        address={address}
        loading={loading}
        onAddressChange={setAddress}
        onSubmit={onSubmit}
        onUseSample={() => setAddress(SAMPLE_ADDRESS)}
      />

      {error ? <ErrorMessage message={error} /> : null}
      {result ? <ResultCard data={result} /> : null}
    </main>
  );
}
