type Props = {
  address: string;
  suggestions: string[];
  loading: boolean;
  suggestionsLoading: boolean;
  onAddressChange: (value: string) => void;
  onSelectSuggestion: (value: string) => void;
  onSubmit: () => void;
  onUseSample: () => void;
};

export function AddressSearchForm({
  address,
  suggestions,
  loading,
  suggestionsLoading,
  onAddressChange,
  onSelectSuggestion,
  onSubmit,
  onUseSample,
}: Props) {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
      className="card"
    >
      <label htmlFor="address-input">Address</label>
      <input
        id="address-input"
        value={address}
        onChange={(event) => onAddressChange(event.target.value)}
        placeholder="346 PANORAMA AVENUE BATHURST"
        disabled={loading}
      />
      {!loading && suggestionsLoading ? <p className="hint">Searching addresses...</p> : null}
      {!loading && suggestions.length > 0 ? (
        <ul className="suggestions">
          {suggestions.map((item) => (
            <li key={item}>
              <button
                type="button"
                className="suggestion-item"
                onClick={() => onSelectSuggestion(item)}
              >
                {item}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      <div className="actions">
        <button type="submit" disabled={loading}>
          {loading ? "Resolving..." : "Resolve"}
        </button>
        <button type="button" onClick={onUseSample} disabled={loading}>
          Try Sample
        </button>
      </div>
    </form>
  );
}
