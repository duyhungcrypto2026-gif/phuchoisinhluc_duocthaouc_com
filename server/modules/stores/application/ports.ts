import type { Store, StoreInput } from "../../../../shared/contracts";

export interface StoreRepository {
  list(options?: { includeInactive?: boolean }): Promise<Store[]>;
  find(id: string): Promise<Store | null>;
  add(id: string, input: StoreInput): Promise<void>;
  update(id: string, input: StoreInput): Promise<void>;
  remove(id: string): Promise<void>;
}
