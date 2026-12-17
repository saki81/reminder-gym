import { apiClient } from "./clientApi";
import type { EquipmentPayload } from "@/types";


export const equipmentApi = {

    getEquipments: () => apiClient.get("/equipment"),

    getEquipment: (id: string) => apiClient.get(`/equipment${id}`),

    createEquipment: (payload: EquipmentPayload) => apiClient.post("/equipment", payload),

    updateEquipment: (id: string, payload: EquipmentPayload) => apiClient.patch(`/equipment${id}`, payload),

    deleteEquipment: (id: string) => apiClient.delete(`/equipment${id}`),
}