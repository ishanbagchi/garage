'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useVehicles, Vehicle } from '@/hooks/useVehicles';
import { useVehicleHealth } from '@/hooks/useVehicleHealth';
import { VehicleCard } from '@/components/VehicleCard';
import { VehicleFormModal } from '@/components/VehicleFormModal';
import { DeleteConfirmModal } from '@/components/DeleteConfirmModal';

export default function GaragePage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { vehicles, loading: vehiclesLoading, createVehicle, updateVehicle, deleteVehicle } = useVehicles();
  const { health } = useVehicleHealth();

  const [showForm, setShowForm] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [deletingVehicle, setDeletingVehicle] = useState<Vehicle | null>(null);

  useEffect(() => {
    if (!authLoading && !user) router.replace('/login');
  }, [user, authLoading, router]);

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <span className="font-display font-bold text-2xl text-chrome-silver tracking-tight animate-pulse">
          GARAGE
        </span>
      </div>
    );
  }

  function openAdd() {
    setEditingVehicle(null);
    setShowForm(true);
  }

  function openEdit(vehicle: Vehicle) {
    setEditingVehicle(vehicle);
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingVehicle(null);
  }

  return (
    <>
      <main className="w-full max-w-5xl mx-auto px-6 py-10">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="font-display font-bold text-3xl text-tarmac tracking-tight">
              Your vehicles
            </h2>
            {!vehiclesLoading && vehicles.length > 0 && (
              <p className="font-body text-chrome-silver text-sm mt-1">
                {vehicles.length} vehicle{vehicles.length !== 1 ? 's' : ''}
              </p>
            )}
          </div>
          {vehicles.length > 0 && (
            <button
              onClick={openAdd}
              className="bg-indicator-amber text-white font-body font-medium text-sm px-5 py-2.5 rounded-[8px] hover:bg-[#c47a19] transition-colors"
            >
              + Add vehicle
            </button>
          )}
        </div>

        {vehiclesLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2].map((i) => (
              <div key={i} className="bg-white border border-chrome-silver/40 rounded-[10px] p-5 h-36 animate-pulse" />
            ))}
          </div>
        ) : vehicles.length === 0 ? (
          <div className="border-2 border-dashed border-chrome-silver/40 rounded-[10px] flex flex-col items-center justify-center py-20 gap-3">
            <p className="font-body text-chrome-silver text-sm">No vehicles yet</p>
            <button
              onClick={openAdd}
              className="bg-indicator-amber text-white font-body font-medium text-sm px-5 py-2.5 rounded-[8px] hover:bg-[#c47a19] transition-colors"
            >
              Add your first vehicle
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {vehicles.map((vehicle) => (
              <VehicleCard
                key={vehicle.id}
                vehicle={vehicle}
                health={health[vehicle.id]}
                onEdit={openEdit}
                onDelete={setDeletingVehicle}
              />
            ))}
          </div>
        )}
      </main>

      {showForm && (
        <VehicleFormModal
          vehicle={editingVehicle}
          onSave={editingVehicle
            ? (input) => updateVehicle(editingVehicle.id, input)
            : createVehicle
          }
          onClose={closeForm}
        />
      )}

      {deletingVehicle && (
        <DeleteConfirmModal
          title="Delete vehicle"
          description={`Remove ${deletingVehicle.regNumber}${deletingVehicle.make ? ` (${deletingVehicle.make} ${deletingVehicle.model ?? ''})`.trim() : ''}? This will also delete all its documents and logs.`}
          onConfirm={() => deleteVehicle(deletingVehicle.id)}
          onClose={() => setDeletingVehicle(null)}
        />
      )}
    </>
  );
}
