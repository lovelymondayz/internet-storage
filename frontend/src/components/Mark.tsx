/** Two index cards. The front one has its tab on the right and a rod hole. */
export default function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path
        d="M3 9.5V6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v3.5z"
        className="fill-primary opacity-50"
      />
      <path
        d="M3 11.5a2 2 0 0 1 2-2h11.5V8a2 2 0 0 1 2-2H27a2 2 0 0 1 2 2v18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"
        className="fill-primary"
      />
      <path d="M8 15.5h16" className="stroke-white" strokeWidth="2" strokeLinecap="round" />
      <circle cx="16" cy="22.5" r="2" className="fill-white" />
    </svg>
  );
}
