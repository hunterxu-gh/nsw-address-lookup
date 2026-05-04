import { Collapse } from "antd";

type Props = {
  message: string;
  json?: string | null;
};

export function ErrorMessage({ message, json }: Props) {
  return (
    <div className="card error">
      <p className="error-title">Request failed</p>
      <p className="error-message">{message}</p>
      {json ? (
        <Collapse
          className="error-accordion"
          size="small"
          items={[
            {
              key: "json",
              label: "View error JSON response",
              children: (
                <pre className="json-block error-json">
                  <code>{json}</code>
                </pre>
              ),
            },
          ]}
        />
      ) : null}
    </div>
  );
}
