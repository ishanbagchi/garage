interface VehiclePlateProps {
  regNumber: string;
  className?: string;
}

export function VehiclePlate({ regNumber, className = '' }: VehiclePlateProps) {
  return (
    <div
      className={`inline-flex items-stretch border-2 border-tarmac bg-white rounded-[4px] overflow-hidden ${className}`}
    >
      <div className="bg-ind-blue px-1.5 flex items-center">
        <span className="text-white text-[9px] font-body font-medium tracking-wider rotate-0">
          IND
        </span>
      </div>
      <div className="px-3 py-1.5">
        <span className="font-display font-bold text-[#111111] text-lg tracking-wide">
          {regNumber}
        </span>
      </div>
    </div>
  );
}
