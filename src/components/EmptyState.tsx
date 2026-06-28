export function EmptyState({ title, message }: { title: string; message: string }) {
  return (
    <div className="empty-state glass-card">
      <div className="empty-illustration" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <h2>{title}</h2>
      <p>{message}</p>
    </div>
  );
}
