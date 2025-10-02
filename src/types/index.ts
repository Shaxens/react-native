export interface Obstacle {
  id: string;
  description: string;
  latitude?: number;
  longitude?: number;
  photoUri?: string;
  createdAt: string;
}

export interface Contact {
  id: string;
  name: string;
  phone: string;
  role: string;
}
