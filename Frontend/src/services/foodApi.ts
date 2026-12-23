
import apiClient from "../services/apiClient";
import type { FoodRequest, FoodResponse } from "../components/types/food.types";

const FOODS_BASE_PATH = "/foods";

export const foodApi = {
  getAll: async (): Promise<FoodResponse[]> => {
    const { data } = await apiClient.get<FoodResponse[]>(FOODS_BASE_PATH);
    return data;
  },

  getById: async (id: number): Promise<FoodResponse> => {
    const { data } = await apiClient.get<FoodResponse>(
      `${FOODS_BASE_PATH}/${id}`
    );
    return data;
  },

  create: async (payload: FoodRequest): Promise<FoodResponse> => {
    const { data } = await apiClient.post<FoodResponse>(
      FOODS_BASE_PATH,
      payload
    );
    return data;
  },

  update: async (id: number, payload: FoodRequest): Promise<FoodResponse> => {
    const { data } = await apiClient.put<FoodResponse>(
      `${FOODS_BASE_PATH}/${id}`,
      payload
    );
    return data;
  },

  deactivate: async (id: number): Promise<void> => {
    await apiClient.patch(`${FOODS_BASE_PATH}/${id}/deactivate`);
  },

  uploadImage: async (
    foodId: number,
    file: File
  ): Promise<FoodResponse> => {
    const formData = new FormData();
    formData.append("file", file);

    const { data } = await apiClient.post<FoodResponse>(
      `${FOODS_BASE_PATH}/${foodId}/image`,
      formData,
      {
        headers: {
          "Content-Type": undefined,
        },
      }
    );

    return data;
  },

  removeImage: async (foodId: number): Promise<FoodResponse> => {
    const { data } = await apiClient.delete<FoodResponse>(
      `${FOODS_BASE_PATH}/${foodId}/image`
    );

    return data;
  },
};
