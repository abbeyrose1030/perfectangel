export function BackButton({ onBack }: { onBack: () => void }) {
  return (
    <div className="page-back">
      <button type="button" className="hw-btn" onClick={onBack}>
        Back
      </button>
    </div>
  );
}
