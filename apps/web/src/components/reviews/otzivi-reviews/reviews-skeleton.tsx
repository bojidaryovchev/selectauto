/** While the reviews load: four placeholder blocks. */
export function ReviewsSkeleton() {
  return (
    <div className="in-revs max-sm:grid-cols-1" aria-busy="true" aria-label="Зареждане">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="sa-sk h-36 rounded-lg" />
      ))}
    </div>
  );
}
