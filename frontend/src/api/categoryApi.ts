import { apiClient } from "./clientApi";


export const categoryApi = {
   getCategories: () => apiClient.get("/category"),

}