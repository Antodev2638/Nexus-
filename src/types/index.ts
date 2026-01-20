export interface Profile {
  id: string;
  email: string;
  username: string;
  level: number;
  current_xp: number;
  created_at: string;
}

export interface Goal {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  category: "Carrière" | "Perso" | "Sport" | "Finance";
  is_completed: boolean;
  completed_at: string | null;
  created_at: string;
  milestones?: Milestone[];
}

export interface Milestone {
  id: string;
  goal_id: string;
  title: string;
  is_completed: boolean;
}

export interface Asset {
  id: string;
  user_id: string;
  name: string;
  price: number;
  image_url: string | null;
  status: "wishlist" | "owned";
  acquired_at: string | null;
}

export interface Workout {
  id: string;
  user_id: string;
  type: string;
  value: number;
  unit: string;
  date: string;
}
