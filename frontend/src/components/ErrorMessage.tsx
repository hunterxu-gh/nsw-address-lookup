type Props = {
  message: string;
};

export function ErrorMessage({ message }: Props) {
  return (
    <div className="card error">
      <p className="error-title">Request failed</p>
      <p className="error-message">{message}</p>
    </div>
  );
}
