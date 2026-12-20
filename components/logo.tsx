export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 md:gap-2.5 ${className}`}>
      <svg viewBox="0 0 40 46" className="h-7 w-auto md:h-10" aria-hidden="true">
        <path d="M20 1.500 37.500 7.500v14.200c0 11-7.300 18.600-17.500 22.800C9.800 40.300 2.500 32.700 2.500 21.700V7.500z" fill="#b3171d" />
        <path d="M20 1.500 37.500 7.500v14.200c0 11-7.300 18.600-17.500 22.800z" fill="#8d1016" />
        <path d="m9.500 24.500 3.300-8.300c.5-1.300 1.400-2 2.800-2h8.800c1.400 0 2.300.7 2.800 2l3.300 8.300v7h-4.200v-2.800H13.700v2.800H9.500z" fill="#fff" />
        <path d="M13.200 22.500 15.500 17h9l2.300 5.500z" fill="#8d1016" />
      </svg>
      <span className="text-[1.0625rem] md:text-[1.45rem] font-bold tracking-[-0.03em] [font-stretch:114%]">CarKavach</span>
    </span>
  );
}
