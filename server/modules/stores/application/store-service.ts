import type { Store, StoreInput } from "../../../../shared/contracts";
import { AppError } from "../../../kernel/errors";
import type { StoreRepository } from "./ports";

export class StoreService {
  constructor(private readonly repository: StoreRepository) {}

  listStores() {
    return this.repository.list();
  }

  listAllStores() {
    return this.repository.list({ includeInactive: true });
  }

  async addStore(input: StoreInput): Promise<Store> {
    const id = crypto.randomUUID();
    await this.repository.add(id, input);
    return { id, ...input };
  }

  async updateStore(id: string, input: StoreInput): Promise<Store> {
    await this.ensureExists(id);
    await this.repository.update(id, input);
    return { id, ...input };
  }

  async removeStore(id: string) {
    await this.ensureExists(id);
    await this.repository.remove(id);
  }

  private async ensureExists(id: string) {
    if (!(await this.repository.find(id))) throw new AppError("not_found", "Không tìm thấy nơi bán này.");
  }
}
