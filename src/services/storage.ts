import AsyncStorage from "@react-native-async-storage/async-storage";
import { Obstacle } from "../types";

const STORAGE_KEY = "@obstacles";

export const getObstacles = async (): Promise<Obstacle[]> => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Erreur lors de la récupération des obstacles:", error);
    return [];
  }
};

export const saveObstacles = async (obstacles: Obstacle[]): Promise<void> => {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(obstacles));
  } catch (error) {
    console.error("Erreur lors de la sauvegarde des obstacles:", error);
  }
};

export const addObstacle = async (obstacle: Obstacle): Promise<void> => {
  const obstacles = await getObstacles();
  obstacles.push(obstacle);
  await saveObstacles(obstacles);
};

export const deleteObstacle = async (id: string): Promise<void> => {
  const obstacles = await getObstacles();
  const filtered = obstacles.filter((obstacle) => obstacle.id !== id);
  await saveObstacles(filtered);
};
