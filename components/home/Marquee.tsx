/** A slow ribbon of occasions and design names under the banner. */
export default function Marquee({ names }: { names: string[] }) {
  const words = ["Mehndi", "Mayun", "Nikah", "Baraat", "Walima", "Save the date", ...names, "Birthdays"];
  const row = (hidden: boolean) => (
    <ul className="mq-row" aria-hidden={hidden || undefined}>
      {words.map((w, i) => (
        <li key={i}>{w}</li>
      ))}
    </ul>
  );
  return (
    <div className="mq" role="presentation">
      <div className="mq-track">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
