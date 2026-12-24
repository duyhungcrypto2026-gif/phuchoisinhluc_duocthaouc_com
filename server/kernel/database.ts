export type SqlValue = string | number | null;
export type Statement = { sql: string; params?: SqlValue[] };

export interface Database {
  all<Row>(sql: string, params?: SqlValue[]): Promise<Row[]>;
  batch(statements: Statement[]): Promise<void>;
}
