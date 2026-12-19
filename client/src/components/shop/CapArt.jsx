/** Line drawing of a cap with its stitching. Takes the text colour; the thread is always orange. */
export default function CapArt({ className = "" }) {
  const thread = { stroke: "#EE751A", strokeWidth: 1.8, strokeDasharray: "6 5" };
  return (
    <svg viewBox="0 0 320 200" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M48 138C44 72 92 30 160 30s116 42 112 108" />
      <path d="M160 30c-38 24-52 58-54 94M160 30c38 24 52 58 54 94" strokeWidth="2" />
      <path d="M152 37c-32 24-44 54-46 86M168 37c32 24 44 54 46 86" transform="translate(0 2)" {...thread} />
      <path d="M48 138c54-22 170-22 224 0 26 12 34 28 24 34-46-20-226-20-272 0-10-6-2-22 24-34Z" />
      <path d="M44 150c62-20 170-20 232 0M36 160c66-19 182-19 248 0" {...thread} />
      <ellipse cx="160" cy="28" rx="11" ry="5" fill="currentColor" />
      <circle cx="84" cy="84" r="3.5" strokeWidth="2" />
      <circle cx="236" cy="84" r="3.5" strokeWidth="2" />
    </svg>
  );
}
