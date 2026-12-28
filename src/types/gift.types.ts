
export type GiftShape =
  | "square"
  | "rectangle"
  | "bag"
  | "cylinder";

export type GiftType = "virtual" | "money";

export type GiftStatus =
  | "pending"
  | "received"
  | "hidden"
  | "removed";

export interface OwnerGiftDesign {
  id: string;
  name: string;
  description: string | null;
  image_url: string | null;
  color: string | null;
  ribbon: string | null;
  shape: string | null;
  texture: string | null;
}

export interface Gift {
  id: string;
  tree_id: string;
  gift_design_id: string;
  gift_type: GiftType;
  sender_name: string | null;
  is_anonymous: boolean;
  message: string;
  status: GiftStatus;
  created_at: string;
  gift_design: OwnerGiftDesign | null;
}

export type OwnerGift = Gift;
