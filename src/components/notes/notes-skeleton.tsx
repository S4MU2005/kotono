import { Bone, Loading } from "@/components/dashboard/skeleton";

export function NotesSkeleton({ label }: { label: string }) {
  return (
    <Loading label={label} className="flex flex-col gap-6">
      <Bone className="h-12" />
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="flex items-center justify-between border-b border-grid pb-5">
          <Bone className="h-6 w-1/2" />
          <Bone className="size-6" />
        </div>
      ))}
    </Loading>
  );
}
