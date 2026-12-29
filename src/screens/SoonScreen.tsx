export function SoonScreen({ title, copy }: { title: string; copy: string }) {
  return (
    <div className="inner-screen soon-screen">
      <p className="lcd-kicker">coming later</p>
      <h1>{title}</h1>
      <p>{copy}</p>
    </div>
  );
}
