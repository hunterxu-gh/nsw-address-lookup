import { AutoComplete, Button, Input, Space, Spin } from "antd";

type Props = {
  address: string;
  suggestions: string[];
  dropdownOpen: boolean;
  showNoResult: boolean;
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
  dropdownOpen,
  showNoResult,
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
      <div className="input-row">
        <AutoComplete
          open={dropdownOpen || showNoResult}
          value={address}
          options={suggestions.map((item) => ({ value: item, label: item }))}
          onSelect={(value) => onSelectSuggestion(value)}
          onChange={(value) => onAddressChange(value)}
          notFoundContent={
            suggestionsLoading ? <Spin size="small" /> : showNoResult ? <span className="hint">No results found</span> : null
          }
          dropdownMatchSelectWidth
          className="address-autocomplete"
        >
          <Input
            id="address-input"
            placeholder="346 PANORAMA AVENUE BATHURST"
            disabled={loading}
            autoComplete="off"
            allowClear
          />
        </AutoComplete>
      </div>

      <div className="actions">
        <Space size={10}>
          <Button type="primary" htmlType="submit" loading={loading} className="teal-button">
            Resolve
          </Button>
          <Button onClick={onUseSample} disabled={loading}>
            Try Sample
          </Button>
        </Space>
      </div>
    </form>
  );
}
