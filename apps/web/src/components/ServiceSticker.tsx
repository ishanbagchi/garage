interface ServiceStickerProps {
  label: string;
  value: string;
  className?: string;
}

export function ServiceSticker({ label, value, className = '' }: ServiceStickerProps) {
  return (
    <div
      className={`inline-flex flex-col items-center justify-center w-20 h-20 rounded-full border-2 border-dashed border-indicator-amber bg-[#FAEEDA] ${className}`}
    >
      <span className="font-body text-[#854F0B] text-[9px] uppercase tracking-wide">
        {label}
      </span>
      <span className="font-data font-medium text-[#412402] text-xs mt-0.5 font-tabular">
        {value}
      </span>
    </div>
  );
}
