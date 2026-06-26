'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams, useSearchParams } from 'next/navigation';
import { FileText, Wrench, Receipt, Pencil } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useVehicles, Vehicle } from '@/hooks/useVehicles';
import { VehiclePlate } from '@/components/VehiclePlate';
import { VehicleFormModal } from '@/components/VehicleFormModal';
import { DocumentSection } from '@/components/DocumentSection';
import { MaintenanceSection } from '@/components/MaintenanceSection';
import { ExpenseSection } from '@/components/ExpenseSection';

type Tab = 'documents' | 'maintenance' | 'expenses';

const TABS: { id: Tab; label: string; icon: JSX.Element }[] = [
  { id: 'documents', label: 'Documents', icon: <FileText size={15} className="shrink-0" /> },
  { id: 'maintenance', label: 'Maintenance', icon: <Wrench size={15} className="shrink-0" /> },
  { id: 'expenses', label: 'Expenses', icon: <Receipt size={15} className="shrink-0" /> },
];

export default function VehicleDetailPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const vehicleId = params.vehicleId as string;

  const { vehicles, loading: vehiclesLoading, updateVehicle, refresh } = useVehicles();
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [editingVehicle, setEditingVehicle] = useState(false);

  const rawTab = searchParams.get('tab') as Tab | null;
  const activeTab: Tab = rawTab && TABS.some((t) => t.id === rawTab) ? rawTab : 'documents';

  useEffect(() => {
    if (!authLoading && !user) router.replace('/login');
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!vehiclesLoading) {
      const v = vehicles.find((v) => v.id === vehicleId) ?? null;
      if (!v) router.replace('/garage');
      setVehicle(v);
    }
  }, [vehicles, vehiclesLoading, vehicleId, router]);

  if (authLoading || vehiclesLoading || !vehicle) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <span className="font-display font-bold text-2xl text-chrome-silver tracking-tight animate-pulse">
          GARAGE
        </span>
      </div>
    );
  }

  const subtitle = [vehicle.make, vehicle.model, vehicle.year].filter(Boolean).join(' ');

  function setTab(tab: Tab) {
    router.replace(`/garage/${vehicleId}?tab=${tab}`, { scroll: false });
  }

  return (
    <>
    <div className="flex flex-1 overflow-hidden">
        {/* Left sidebar */}
        <aside className="hidden md:flex flex-col w-52 shrink-0 border-r border-chrome-silver/20 bg-workshop-ash/40">
          {/* Vehicle identity */}
          <div className="px-5 py-6 border-b border-chrome-silver/20 flex flex-col gap-3">
            <VehiclePlate regNumber={vehicle.regNumber} />
            {(subtitle || vehicle.fuelType || vehicle.ownerName) && (
              <div className="bg-white/60 rounded-lg px-3 py-2.5 flex flex-col gap-1.5">
                {subtitle && (
                  <p className="font-body font-medium text-tarmac text-sm leading-tight">{subtitle}</p>
                )}
                {vehicle.ownerName && (
                  <div>
                    <p className="font-body text-[10px] uppercase tracking-widest text-chrome-silver/70 leading-none mb-0.5">Owner</p>
                    <p className="font-body text-xs text-tarmac">{vehicle.ownerName}</p>
                  </div>
                )}
                {vehicle.fuelType && (
                  <div>
                    <p className="font-body text-[10px] uppercase tracking-widest text-chrome-silver/70 leading-none mb-0.5">Fuel</p>
                    <p className="font-body text-xs text-tarmac">{vehicle.fuelType}</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Nav items */}
          <nav className="flex flex-col py-3 flex-1">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setTab(tab.id)}
                className={`text-left px-5 py-3 font-body text-sm transition-colors flex items-center gap-2.5 ${
                  activeTab === tab.id
                    ? 'text-tarmac font-medium bg-white border-r-2 border-indicator-amber'
                    : 'text-chrome-silver hover:text-tarmac hover:bg-white/50'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
            <button
              onClick={() => setEditingVehicle(true)}
              className="mt-auto mx-3 mb-2 text-xs font-body text-chrome-silver hover:text-tarmac transition-colors flex items-center gap-1.5 px-2 py-2 rounded-lg hover:bg-white/50"
            >
              <Pencil size={11} className="shrink-0" /> Edit vehicle
            </button>
          </nav>
        </aside>

        {/* Main content */}
        <main className="flex-1 overflow-y-auto">
          {/* Mobile: vehicle header + horizontal tab bar */}
          <div className="md:hidden px-5 pt-6 pb-4 border-b border-chrome-silver/20">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="flex flex-col gap-1">
                <VehiclePlate regNumber={vehicle.regNumber} />
                {subtitle && (
                  <p className="font-body font-medium text-tarmac text-sm">{subtitle}</p>
                )}
                {(vehicle.fuelType || vehicle.ownerName) && (
                  <p className="font-body text-chrome-silver text-xs">
                    {[vehicle.fuelType, vehicle.ownerName].filter(Boolean).join(' · ')}
                  </p>
                )}
              </div>
              <button
                onClick={() => setEditingVehicle(true)}
                className="border border-chrome-silver text-tarmac font-body font-medium text-xs px-3 py-1.5 rounded-[8px] hover:bg-workshop-ash transition-colors whitespace-nowrap"
              >
                Edit
              </button>
            </div>
            <div className="flex gap-1">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setTab(tab.id)}
                  className={`px-3 py-2 font-body text-sm rounded-[8px] transition-colors flex items-center gap-1.5 ${
                    activeTab === tab.id
                      ? 'bg-tarmac text-white font-medium'
                      : 'text-chrome-silver hover:text-tarmac hover:bg-workshop-ash'
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Tab content */}
          <div className="px-8 py-8">
            {activeTab === 'documents' && (
              <DocumentSection vehicleId={vehicleId} onVehicleUpdate={() => refresh()} />
            )}
            {activeTab === 'maintenance' && (
              <MaintenanceSection vehicleId={vehicleId} />
            )}
            {activeTab === 'expenses' && (
              <ExpenseSection vehicleId={vehicleId} />
            )}
          </div>
        </main>
      </div>

      {editingVehicle && (
        <VehicleFormModal
          vehicle={vehicle}
          onSave={async (input) => {
            const updated = await updateVehicle(vehicle.id, input);
            setVehicle(updated);
          }}
          onClose={() => setEditingVehicle(false)}
        />
      )}
    </>
  );
}
