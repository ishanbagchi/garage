import Link from 'next/link';
import { Reminder } from '@/hooks/useReminders';

const DOC_TYPE_LABEL: Record<Reminder['type'], string> = {
  LICENSE: 'Driving License',
  RC: 'Registration Certificate',
  INSURANCE: 'Insurance Policy',
  PUC: 'PUC Certificate',
};

function getDaysLeft(expiryDate: string): number {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const expiry = new Date(expiryDate);
  expiry.setHours(0, 0, 0, 0);
  return Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

function urgencyPill(daysLeft: number) {
  if (daysLeft < 0) {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-body font-medium bg-brake-rust/20 text-brake-rust">
        Expired {Math.abs(daysLeft)} day{Math.abs(daysLeft) !== 1 ? 's' : ''} ago
      </span>
    );
  }
  if (daysLeft === 0) {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-body font-medium bg-brake-rust/20 text-brake-rust">
        Expires today
      </span>
    );
  }
  if (daysLeft <= 3) {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-body font-medium bg-brake-rust/20 text-brake-rust">
        {daysLeft} day{daysLeft !== 1 ? 's' : ''} left
      </span>
    );
  }
  if (daysLeft <= 15) {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-body font-medium bg-indicator-amber/20 text-[#854F0B]">
        {daysLeft} days left
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-body font-medium bg-coolant-teal/20 text-coolant-teal">
      {daysLeft} days left
    </span>
  );
}

interface ReminderCardProps {
  reminder: Reminder;
}

export function ReminderCard({ reminder }: ReminderCardProps) {
  const daysLeft = getDaysLeft(reminder.expiryDate);
  const vehicleName = [reminder.vehicle.make, reminder.vehicle.model]
    .filter(Boolean)
    .join(' ') || reminder.vehicle.regNumber;
  const expiryFormatted = new Date(reminder.expiryDate).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <Link
      href={`/garage/${reminder.vehicle.id}`}
      className="block bg-white border border-chrome-silver/40 rounded-[10px] p-4 hover:border-chrome-silver transition-colors"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-body font-medium text-tarmac text-sm truncate">
            {DOC_TYPE_LABEL[reminder.type]}
          </p>
          <p className="font-body text-chrome-silver text-xs mt-0.5 truncate">
            {vehicleName}
            {vehicleName !== reminder.vehicle.regNumber && (
              <span className="ml-1 font-mono">{reminder.vehicle.regNumber}</span>
            )}
          </p>
        </div>
        {urgencyPill(daysLeft)}
      </div>
      <p className="font-body text-chrome-silver text-xs mt-3">
        Expires <span className="text-tarmac">{expiryFormatted}</span>
      </p>
    </Link>
  );
}
