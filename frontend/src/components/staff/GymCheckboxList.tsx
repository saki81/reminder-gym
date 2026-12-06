import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import type { OwnedGym } from "@/types";

type Props = {
  gyms: OwnedGym[];
  value: string[];
  onChange: (gymIds: string[]) => void;
  disabled?: boolean;
};


export const GymCheckboxList = ({ gyms, value, onChange, disabled }: Props) => {
  const activeGymIds = gyms.filter((gym) => gym.isActive).map((gym) => gym.id);
  const allSelected =
    activeGymIds.length > 0 && activeGymIds.every((id) => value.includes(id));

  const toggleGym = (gymId: string) => {
    onChange(
      value.includes(gymId)
        ? value.filter((id) => id !== gymId)
        : [...value, gymId]
    );
  };

  const toggleAll = () => {
    onChange(allSelected ? [] : activeGymIds);
  };

  if (gyms.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        You do not own any gyms yet.
      </p>
    );
  }

  return (
    <div className="space-y-2.5 rounded-lg border p-3">
      {gyms.length > 1 && (
        <div className="flex items-center gap-2 border-b pb-2.5">
          <Checkbox
            id="gym-all"
            checked={allSelected}
            onCheckedChange={toggleAll}
            disabled={disabled}
          />
          <Label htmlFor="gym-all" className="cursor-pointer text-sm font-medium">
            All gyms
          </Label>
        </div>
      )}

      {gyms.map((gym) => (
        <div key={gym.id} className="flex items-center gap-2">
          <Checkbox
            id={`gym-${gym.id}`}
            checked={value.includes(gym.id)}
            onCheckedChange={() => toggleGym(gym.id)}
            disabled={disabled || !gym.isActive}
          />
          <Label
            htmlFor={`gym-${gym.id}`}
            className="flex-1 cursor-pointer text-sm font-normal"
          >
            {gym.gymName}
            {gym.city && (
              <span className="text-muted-foreground"> · {gym.city}</span>
            )}
          </Label>
          {!gym.isActive && (
            <span className="text-[10px] text-destructive">Inactive</span>
          )}
        </div>
      ))}
    </div>
  );
};