import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { EquipmentTable} from "@/components/equipment/EquipmentTable";
import { EquipmentFormDialog } from "@/components/equipment/EquipmentFormDialog";
import type { Equipment } from "@/types";

type FormDialogState = { mode: "create" } | { mode: "edit"; equipment: Equipment } | null;
    
 
export  function EquipmentPage() {

const [formDialog, setFormDialog] = useState<FormDialogState>(null);
const [dialogKey, setDialogKey] = useState(0); // new key = the form is resets every time it is opened

const openDialog = (state: Exclude<FormDialogState, null>) => {
    setDialogKey((k) => k + 1 )
    setFormDialog(state)
 }
  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div>
        <h1 className="text-2xl font-semibold tracking-tight">Equipment</h1>
        <p className="text-sm text-muted-foreground">
          Manage the equipment in your current gym.
        </p>
      </div>
      
      <Button onClick={() => openDialog({ mode: "create" })}>
            <Plus className="mr-2 h-4 w-4" />
            Add equipment
      </Button>
      </div>
      <EquipmentTable  onEdit={(equipment) => openDialog({ mode: "edit", equipment})}/>
     
       <EquipmentFormDialog
        key={dialogKey}
        open={formDialog !== null}
        onOpenChange={(open) => {
          if (!open) setFormDialog(null);
        }}
        mode={formDialog?.mode ?? "create"}
        equipment={formDialog?.mode === "edit" ? formDialog.equipment : undefined}
      />
    </div>
  );
}