export const Chip = ({ label, selected }: { label: string; selected?: boolean }) => (
  <span className={selected ? 'h-8 px-3 rounded-full bg-brand-primary text-white' : 'h-8 px-3 rounded-full bg-surface'}>{label}</span>
);
