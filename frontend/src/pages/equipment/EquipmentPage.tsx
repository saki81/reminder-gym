import { EquipmentTable } from "@/components/equipment/EquipmentTable";
 
export  function EquipmentPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Equipment</h1>
        <p className="text-sm text-muted-foreground">
          Manage the equipment in your current gym.
        </p>
      </div>
      <EquipmentTable/>
    </div>
  );
}