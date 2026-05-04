import { ResolveResponse } from "../types";

type Props = {
  data: ResolveResponse;
};

export function ResultCard({ data }: Props) {
  return (
    <div className="card result">
      <h2>Resolved Address Context</h2>
      <p>
        <strong>Latitude:</strong> {data.location.latitude}
      </p>
      <p>
        <strong>Longitude:</strong> {data.location.longitude}
      </p>
      <p>
        <strong>Suburb:</strong> {data.suburb}
      </p>
      <p>
        <strong>State Electoral District:</strong> {data.stateElectoralDistrict}
      </p>
    </div>
  );
}
