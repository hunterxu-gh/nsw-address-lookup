type Props = {
  message: string;
};

export function ErrorMessage({ message }: Props) {
  return <div className="card error">{message}</div>;
}
