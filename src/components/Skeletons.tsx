export function ProductGridSkeleton() {
  return (
    <div className="product-grid">
      {Array.from({ length: 6 }).map((_, index) => (
        <div className="skeleton-card glass-card" key={index}>
          <div className="skeleton skeleton-image" />
          <div className="skeleton skeleton-line short" />
          <div className="skeleton skeleton-line" />
          <div className="skeleton skeleton-line" />
        </div>
      ))}
    </div>
  );
}
