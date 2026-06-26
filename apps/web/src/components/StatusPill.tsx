type Status = 'valid' | 'due-soon' | 'overdue';

interface StatusPillProps {
  status: Status;
  label: string;
}

const statusStyles: Record<Status, string> = {
  'valid': 'bg-coolant-teal/20 text-coolant-teal',
  'due-soon': 'bg-indicator-amber/20 text-[#854F0B]',
  'overdue': 'bg-brake-rust/20 text-brake-rust',
};

export function StatusPill({ status, label }: StatusPillProps) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-body font-medium ${statusStyles[status]}`}>
      {label}
    </span>
  );
}
