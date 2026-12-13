import "server-only";
import { getShare, hasPinAccess, isExpired, ownerName, sharedRecipes, type Share } from "./shares";
import type { Recipe } from "./types";

export type SharedAccess =
  | { state: "missing" }
  | { state: "expired"; owner: string }
  | { state: "locked"; share: Share; owner: string }
  | { state: "open"; share: Share; owner: string; recipes: Recipe[] };

export async function loadShared(token: string): Promise<SharedAccess> {
  const share = await getShare(token);
  if (!share) return { state: "missing" };
  const owner = await ownerName(share.userId);
  if (isExpired(share)) return { state: "expired", owner };
  if (!(await hasPinAccess(share))) return { state: "locked", share, owner };
  return { state: "open", share, owner, recipes: await sharedRecipes(share) };
}
