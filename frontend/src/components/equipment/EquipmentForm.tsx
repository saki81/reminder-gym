 import { Controller, useForm, type UseFormSetError } from "react-hook-form";
 import { Loader2 } from "lucide-react";
 import { Button } from "../ui/button";
 import { Input } from "../ui/input";
 import { Label } from "../ui/label";
 import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCategories } from "@/hooks/category/useCategories"
import type { Equipment } from "@/types";


export interface EquipmentFormValues {
    name: string;
    brand: string;
    model: string;
    categoryId: string;
    inventoryNumber: string;
    serialNumber: string;
    serviceIntervalDays: string;
    noServiceInterval: boolean;
}

export const emptyEquipmentValues: EquipmentFormValues = {
    name: "",
    brand: "",
    model: "",
    categoryId: "",
    inventoryNumber: "",
    serialNumber: "",
    serviceIntervalDays: "180",
    noServiceInterval: false,
};

export const toEquipmentFormValues = (equipment: Equipment): EquipmentFormValues => {
    return {
        name: equipment.name,
        brand: equipment.brand ?? "",
        model: equipment.model ?? "",
        categoryId: equipment.categoryId,
        inventoryNumber: equipment.inventoryNumber ?? "",
        serialNumber: equipment.serialNumber ?? "",
        serviceIntervalDays:
        equipment.serviceIntervalDays === null ? "" : String(equipment.serviceIntervalDays),
        noServiceInterval: equipment.serviceIntervalDays === null,

    };
}

interface EquipmentFormProps {
  mode: "create" | "edit";
  defaultValues?: EquipmentFormValues;
  onSubmit: (
    data: EquipmentFormValues,
    setError: UseFormSetError<EquipmentFormValues>,
  ) => void;
  isPending: boolean;
  onCancel?: () => void;
  submitLabel?: string;
}


export function EquipmentForm({
  mode,
  defaultValues,
  onSubmit,
  isPending,
  onCancel,
  submitLabel = "Save",
}: EquipmentFormProps) {
  const {
    register,
    control,
    handleSubmit,
    setError,
    watch,
    getValues,
    setValue,
    formState: { errors, isDirty },
  } = useForm<EquipmentFormValues>({
    defaultValues: defaultValues ?? emptyEquipmentValues,
  });
 
  const { data: categories = [], isLoading: categoriesLoading } = useCategories();
  const noServiceInterval = watch("noServiceInterval");
 
  return (
    <form
      onSubmit={handleSubmit((data) => onSubmit(data, setError))}
      className="space-y-4"
      noValidate
    >
      <div className="space-y-1.5">
        <Label htmlFor="name">Name</Label>
        <Input
          id="name"
          aria-invalid={!!errors.name}
          {...register("name", {
            required: "Name is required",
            minLength: { value: 2, message: "Name must be at least 2 characters" },
            maxLength: { value: 100, message: "Name must be at most 100 characters" },
          })}
        />
        {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
      </div>
 
      <div className="space-y-1.5">
        <Label htmlFor="categoryId">Category</Label>
        <Controller
          name="categoryId"
          control={control}
          rules={{ required: "Category is required" }}
          render={({ field }) => (
            <Select
              value={field.value || null}
              onValueChange={(v) => field.onChange(v ?? "")}
              disabled={categoriesLoading}
            >
              <SelectTrigger id="categoryId" className="w-full" aria-invalid={!!errors.categoryId}>
                <SelectValue placeholder="Select category">
                  {(value: string | null) =>
                    categories.find((c) => c.id === value)?.name ?? "Select category"
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        {errors.categoryId && (
          <p className="text-xs text-destructive">{errors.categoryId.message}</p>
        )}
      </div>
 
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="brand">
            Brand <span className="text-xs text-muted-foreground">(optional)</span>
          </Label>
          <Input
            id="brand"
            aria-invalid={!!errors.brand}
            {...register("brand", {
              maxLength: { value: 100, message: "Brand must be at most 100 characters" },
            })}
          />
          {errors.brand && <p className="text-xs text-destructive">{errors.brand.message}</p>}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="model">
            Model <span className="text-xs text-muted-foreground">(optional)</span>
          </Label>
          <Input
            id="model"
            aria-invalid={!!errors.model}
            {...register("model", {
              maxLength: { value: 100, message: "Model must be at most 100 characters" },
            })}
          />
          {errors.model && <p className="text-xs text-destructive">{errors.model.message}</p>}
        </div>
      </div>
 
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="inventoryNumber">
            Inventory no. <span className="text-xs text-muted-foreground">(optional)</span>
          </Label>
          <Input
            id="inventoryNumber"
            aria-invalid={!!errors.inventoryNumber}
            {...register("inventoryNumber", {
              maxLength: { value: 50, message: "At most 50 characters" },
            })}
          />
          {errors.inventoryNumber && (
            <p className="text-xs text-destructive">{errors.inventoryNumber.message}</p>
          )}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="serialNumber">
            Serial no. <span className="text-xs text-muted-foreground">(optional)</span>
          </Label>
          <Input
            id="serialNumber"
            aria-invalid={!!errors.serialNumber}
            {...register("serialNumber", {
              maxLength: { value: 100, message: "At most 100 characters" },
            })}
          />
          {errors.serialNumber && (
            <p className="text-xs text-destructive">{errors.serialNumber.message}</p>
          )}
        </div>
      </div>
 
      <div className="space-y-1.5">
        <Label htmlFor="serviceIntervalDays">Service interval (days)</Label>
        <Input
          id="serviceIntervalDays"
          type="number"
          inputMode="numeric"
          disabled={noServiceInterval}
          aria-invalid={!!errors.serviceIntervalDays}
          {...register("serviceIntervalDays", {
            validate: (value) => {
              if (getValues("noServiceInterval")) return true;
              if (value.trim() === "") return true; // izostavljeno: backend koristi 180
              const n = Number(value);
              return (Number.isInteger(n) && n >= 1 && n <= 3650) || "Enter a whole number from 1 to 3650";
            },
          })}
        />
        {errors.serviceIntervalDays && (
          <p className="text-xs text-destructive">{errors.serviceIntervalDays.message}</p>
        )}
        <label className="flex items-center gap-2 pt-1 text-sm">
          <input
            type="checkbox"
            className="h-4 w-4 accent-primary"
            {...register("noServiceInterval", {
              onChange: (e) => {
                // pri vraćanju na redovan servis predloži default 180
                if (!e.target.checked && !getValues("serviceIntervalDays").trim()) {
                  setValue("serviceIntervalDays", "180", { shouldDirty: true });
                }
              },
            })}
          />
          <span>No regular service for this equipment</span>
        </label>
      </div>
 
      <div className="flex gap-2 pt-2">
        {onCancel && (
          <Button type="button" variant="outline" className="flex-1" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button
          type="submit"
          className="flex-1"
          disabled={isPending || (mode === "edit" && !isDirty)}
        >
          {isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving…
            </>
          ) : (
            submitLabel
          )}
        </Button>
      </div>
    </form>
  );
}
 

