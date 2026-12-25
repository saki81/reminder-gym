import { useState } from "react";
import { Loader2, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "../ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ConfirmDialog } from "../shared/ConfirmDialog";
import { useAuth } from "@/hooks/shared/useAuth";
import { useCategories } from "@/hooks/category/useCategories";
import { useEquipments } from "@/hooks/equipment/useEquipments";
import { useDebouncedValue } from "@/hooks/shared/useDebouncedValue";
import { useDeleteEquipment } from "@/hooks/equipment/useDeleteEquipment";
import type { Equipment } from "@/types";
import { EquipmentFormDialog } from "./EquipmentFormDialog";

const PAGE_SIZE = 12;

type FormDialogState = { mode: "create" } | { mode: "edit"; equipment: Equipment } | null;


export const EquipmentTable = () => {
    const { hasRole } = useAuth();
    // Backend: delete equipment is solo OWNER (create and update: STAFF and OWNER)
    const canDelete = hasRole(["OWNER"]);

    const { data: categories = [] } = useCategories();
    const deleteEquipment = useDeleteEquipment();

    const [page, setPage] = useState(1);
    const [searchInput, setSearchInput] = useState("");
    const [categoryId, setCategoryId] = useState("all");
    const [pendingId, setPendingId] = useState<string | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<{ id: string; label: string } | null>(null);
    const [formDialog, setFormDialog] = useState<FormDialogState>(null);
    const [dialogKey, setDialogKey] = useState(0); // new key = the form is resets every time it is opened

    const search = useDebouncedValue(searchInput.trim(), 400);

    const { data, isLoading, isFetching, isError } = useEquipments({
        page,
        limit: PAGE_SIZE,
        search: search || undefined,
        categoryId: categoryId === "all" ? undefined : categoryId,
    });

    const rows = data?.equipments ?? [];
    const totalPages = data?.pagination.totalPages ?? 1;
    const hasFilters = search !== "" || categoryId !== "all";


    const openDialog = (state: Exclude<FormDialogState, null>) => {
        setDialogKey((k) => k + 1);
        setFormDialog(state);
    };

    const handleDelete = () => {
        if (!deleteTarget) return;
        const { id } = deleteTarget;
        setPendingId(id);
        deleteEquipment.mutate(id, {
            onSuccess: () => {
                setDeleteTarget(null);
                if (rows.length === 1 && page > 1) setPage(page - 1)
            },
            onSettled: () => setPendingId(null)
        });
    };

    const categoryLabel = (value: string | null) =>
    value && value !== "all"
      ? (categories.find((c) => c.id === value)?.name ?? "All categories")
      : "All categories";

    
     return (
    <>
      <Card className="gap-0 p-0">
        <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by name, brand, model, inventory or serial no."
              className="pl-9 w-74 sm:w-96"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <Select
            value={categoryId}
            onValueChange={(v) => {
              setCategoryId(v ?? "all");
              setPage(1);
            }}
          >
            <SelectTrigger className="w-full sm:w-52">
              <SelectValue>{(value: string | null) => categoryLabel(value)}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {categories.map((category) => (
                <SelectItem key={category.id} value={category.id}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={() => openDialog({ mode: "create" })}>
            <Plus className="mr-2 h-4 w-4" />
            Add equipment
          </Button>
        </div>
 
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : isError ? (
          <div className="py-16 text-center text-sm text-muted-foreground">
            Failed to load equipment. Please try again.
          </div>
        ) : rows.length === 0 ? (
          <div className="py-16 text-center text-sm text-muted-foreground">
            {hasFilters
              ? "No equipment matches your filters."
              : "No equipment yet. Add your first piece of equipment."}
          </div>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Equipment</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Inventory no.</TableHead>
                  <TableHead>Service every</TableHead>
                  <TableHead>Maintenances</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((item) => {
                  const isRowPending = pendingId === item.id;
                  const subtitle = [item.brand, item.model].filter(Boolean).join(" · ");
                  return (
                    <TableRow key={item.id}>
                      <TableCell>
                        <div className="font-medium">{item.name}</div>
                        {subtitle && (
                          <div className="text-xs text-muted-foreground">{subtitle}</div>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{item.category.name}</Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {item.inventoryNumber ?? "—"}
                      </TableCell>
                      <TableCell>
                        {item.serviceIntervalDays === null
                          ? <span className="text-muted-foreground">No service</span>
                          : `${item.serviceIntervalDays} days`}
                      </TableCell>
                      <TableCell>{item._count?.maintenances ?? 0}</TableCell>
                      <TableCell>
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={isRowPending}
                            onClick={() => openDialog({ mode: "edit", equipment: item })}
                          >
                            <Pencil className="mr-1 h-4 w-4" />
                            Edit
                          </Button>
                          {canDelete && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-destructive hover:text-destructive"
                              disabled={isRowPending}
                              onClick={() => setDeleteTarget({ id: item.id, label: item.name })}
                            >
                              <Trash2 className="mr-1 h-4 w-4" />
                              Delete
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
 
            <div className="flex items-center justify-between border-t p-4 text-sm text-muted-foreground">
              <span>
                Page {page} of {totalPages}
                {isFetching && " · refreshing..."}
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1 || isFetching}
                  onClick={() => setPage(page - 1)}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages || isFetching}
                  onClick={() => setPage(page + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          </>
        )}
      </Card>
 
      <EquipmentFormDialog
        key={dialogKey}
        open={formDialog !== null}
        onOpenChange={(open) => {
          if (!open) setFormDialog(null);
        }}
        mode={formDialog?.mode ?? "create"}
        equipment={formDialog?.mode === "edit" ? formDialog.equipment : undefined}
      />
 
      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Delete equipment"
        description={`Delete "${deleteTarget?.label ?? ""}"? All its maintenance records will be deleted too. This cannot be undone.`}
        confirmLabel="Delete"
        pendingLabel="Deleting..."
        cancelLabel="Cancel"
        variant="destructive"
        isPending={deleteEquipment.isPending}
        onConfirm={handleDelete}
      />
    </>
  );
}