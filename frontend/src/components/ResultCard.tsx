import { Tabs } from "antd";
import { ResolveResponse } from "../types";

type Props = {
  data: ResolveResponse;
  statusCode: number | null;
};

export function ResultCard({ data, statusCode }: Props) {
  const jsonText = JSON.stringify(
    {
      statusCode,
      body: data,
    },
    null,
    2,
  );

  return (
    <div className="card result">
      <h2>Lookup Result</h2>
      <Tabs
        defaultActiveKey="formatted"
        items={[
          {
            key: "formatted",
            label: "Formatted",
            children: (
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
            ),
          },
          {
            key: "json",
            label: "JSON",
            children: (
              <pre className="json-block">
                <code>{jsonText}</code>
              </pre>
            ),
          },
        ]}
      />
    </div>
  );
}
