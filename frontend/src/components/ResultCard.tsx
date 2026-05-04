import { ResolveResponse } from "../types";

type Props = {
  data: ResolveResponse;
};

export function ResultCard({ data }: Props) {
  return (
    <div className="card result">
      <h2>Lookup Result</h2>
      <div className="result-grid">
        <div className="result-item">
          <p className="result-label">Latitude</p>
          <p className="result-value">{data.location.latitude}</p>
        </div>
        <div className="result-item">
          <p className="result-label">Longitude</p>
          <p className="result-value">{data.location.longitude}</p>
        </div>
        <div className="result-item">
          <p className="result-label">Suburb</p>
          <p className="result-value">{data.suburb}</p>
        </div>
        <div className="result-item">
          <p className="result-label">State Electoral District</p>
          <p className="result-value">{data.stateElectoralDistrict}</p>
        </div>
      </div>
    </div>
  );
}
