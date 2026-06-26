import { GarageHeader } from '@/components/GarageHeader';

export default function GarageLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <GarageHeader />
      {children}
    </div>
  );
}
