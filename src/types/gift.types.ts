
export type GiftShape =
  | "square"
  | "rectangle"
  | "bag"
  | "cylinder";

export interface Gift {
  id: string;
  tree_id: string;
  sender_name: string | null;
  is_anonymous: boolean;
  shape: GiftShape;
  color: string;
  texture: string | null;
  ribbon: string | null;
  created_at: string;
}
