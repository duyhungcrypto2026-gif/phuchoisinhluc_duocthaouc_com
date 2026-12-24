import type { Store, StoreInput } from "../../../../shared/contracts";
import type { Database, SqlValue } from "../../../kernel/database";
import type { StoreRepository } from "../application/ports";

type StoreRow = { id: string; area: string; name: string; address: string; phones: string; website: string; note: string; is_active: number };

const COLUMNS = "id, area, name, address, phones, website, note, is_active";

const toStore = ({ phones, is_active, ...row }: StoreRow): Store => ({ ...row, phones: JSON.parse(phones) as string[], active: is_active === 1 });
const toParams = (input: StoreInput): SqlValue[] => [input.area, input.name, input.address, JSON.stringify(input.phones), input.website, input.note, Number(input.active)];

export class SqlStoreRepository implements StoreRepository {
  constructor(private readonly db: Database) {}

  async list({ includeInactive = false } = {}) {
    const rows = await this.db.all<StoreRow>(`SELECT ${COLUMNS} FROM stores ${includeInactive ? "" : "WHERE is_active = 1"} ORDER BY position, name`);
    return rows.map(toStore);
  }

  async find(id: string) {
    const [row] = await this.db.all<StoreRow>(`SELECT ${COLUMNS} FROM stores WHERE id = ?`, [id]);
    return row ? toStore(row) : null;
  }

  async add(id: string, input: StoreInput) {
    await this.db.batch([
      {
        sql: `INSERT INTO stores (${COLUMNS}, position) VALUES (?, ?, ?, ?, ?, ?, ?, ?, (SELECT coalesce(max(position), 0) + 1 FROM stores))`,
        params: [id, ...toParams(input)],
      },
    ]);
  }

  async update(id: string, input: StoreInput) {
    await this.db.batch([
      { sql: "UPDATE stores SET area = ?, name = ?, address = ?, phones = ?, website = ?, note = ?, is_active = ? WHERE id = ?", params: [...toParams(input), id] },
    ]);
  }

  async remove(id: string) {
    await this.db.batch([{ sql: "DELETE FROM stores WHERE id = ?", params: [id] }]);
  }
}
