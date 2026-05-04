type Props = {
  address: string;
  loading: boolean;
  onAddressChange: (value: string) => void;
  onSubmit: () => void;
  onUseSample: () => void;
};

export function AddressSearchForm({
  address,
  loading,
  onAddressChange,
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
