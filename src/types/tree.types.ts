
export type TreeStatus = "active" | "inactive" | "deleted";

export interface ChristmasTree {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  status: TreeStatus;
  created_at: string;
  updated_at: string;
}

export interface TreeSettings {
  id: string;
  tree_id: string;
  allow_anonymous: boolean;
  allow_named_gifts: boolean;
  allow_virtual_gifts: boolean;
  allow_money_gifts: boolean;
  gifts_open_at: string;
  gifts_opened_at: string | null;
  payment_instructions: string | null;
  created_at: string;
  updated_at: string;
}

export interface ChristmasTreeWithSettings extends ChristmasTree {
  settings: TreeSettings;
}

export interface CreateTreeInput {
  name: string;
  description?: string;
}

export interface CreateTreeResponse {
  success: boolean;
  tree: ChristmasTree;
  settings: TreeSettings;
  ownerToken: string;
}

export interface UpdateTreeInput {
  name?: string;
  description?: string | null;
}

export interface UpdateTreeSettingsInput {
  allow_anonymous?: boolean;
  allow_named_gifts?: boolean;
  allow_virtual_gifts?: boolean;
  allow_money_gifts?: boolean;
  gifts_open_at?: string;
  payment_instructions?: string | null;
}

export interface TreeOwnerSession {
  treeSlug: string;
  ownerToken: string;
}

export interface PublicTreeResponse {
  tree: ChristmasTree;
  settings: TreeSettings;
}
