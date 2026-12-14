export default function ControlHint({ action, keys }: { action: string; keys: string }) {
  return <span className="control-hint"><strong>{keys}</strong> {action}</span>;
}
