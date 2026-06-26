'use client';

import Link from 'next/link';
import { Eye, Pencil, Trash2 } from 'lucide-react';
import { Vehicle } from '@/hooks/useVehicles';
import { HealthScore } from '@/hooks/useVehicleHealth';
import { VehiclePlate } from './VehiclePlate';

const healthDot: Record<HealthScore, string> = {
  green: 'bg-coolant-teal',
  amber: 'bg-indicator-amber',
  red: 'bg-brake-rust',
};

const healthLabel: Record<HealthScore, string> = {
  green: 'All good',
  amber: 'Needs attention',
  red: 'Action required',
};

interface VehicleCardProps {
  vehicle: Vehicle;
  health?: HealthScore;
  onEdit: (vehicle: Vehicle) => void;
  onDelete: (vehicle: Vehicle) => void;
}

export function VehicleCard({ vehicle, health, onEdit, onDelete }: VehicleCardProps) {
  const subtitle = [vehicle.make, vehicle.model, vehicle.year]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="bg-white border border-chrome-silver/40 rounded-[10px] p-5 flex flex-col gap-4 hover:border-chrome-silver transition-colors">
      <div className="flex items-start justify-between gap-2">
        <Link href={`/garage/${vehicle.id}`}>
          <VehiclePlate regNumber={vehicle.regNumber} className="cursor-pointer" />
        </Link>
        {health && (
          <div className="flex items-center gap-1.5 mt-1" title={healthLabel[health]}>
            <span className={`w-2 h-2 rounded-full shrink-0 ${healthDot[health]}`} />
            <span className="font-body text-xs text-chrome-silver">{healthLabel[health]}</span>
          </div>
        )}
      </div>

      <Link href={`/garage/${vehicle.id}`} className="flex flex-col gap-0.5 hover:opacity-80 transition-opacity">
        {subtitle ? (
          <p className="font-body font-medium text-tarmac text-sm">{subtitle}</p>
        ) : (
          <p className="font-body text-chrome-silver text-sm italic">No details added</p>
        )}
        {vehicle.fuelType && (
          <p className="font-body text-chrome-silver text-xs">{vehicle.fuelType}</p>
        )}
      </Link>

      <div className="flex items-center gap-2 pt-1 border-t border-chrome-silver/20">
        <Link
          href={`/garage/${vehicle.id}`}
          className="flex-1 flex items-center justify-center gap-1.5 font-body text-sm text-tarmac hover:text-indicator-amber transition-colors py-1"
        >
          <Eye size={13} className="shrink-0" /> View
        </Link>
        <div className="w-px h-4 bg-chrome-silver/30" />
        <button
          onClick={() => onEdit(vehicle)}
          className="flex-1 flex items-center justify-center gap-1.5 font-body text-sm text-tarmac hover:text-indicator-amber transition-colors py-1"
        >
          <Pencil size={13} className="shrink-0" /> Edit
        </button>
        <div className="w-px h-4 bg-chrome-silver/30" />
        <button
          onClick={() => onDelete(vehicle)}
          className="flex-1 flex items-center justify-center gap-1.5 font-body text-sm text-chrome-silver hover:text-brake-rust transition-colors py-1"
        >
          <Trash2 size={13} className="shrink-0" /> Delete
        </button>
      </div>
    </div>
  );
}
