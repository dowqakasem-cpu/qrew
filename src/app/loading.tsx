import { Mark } from "@/components/icons";

export default function Loading() {
  return (
    <div className="flex flex-1 items-center justify-center" role="status" aria-label="جارٍ التحميل">
      <span className="animate-pulse"><Mark size={44} /></span>
    </div>
  );
}
