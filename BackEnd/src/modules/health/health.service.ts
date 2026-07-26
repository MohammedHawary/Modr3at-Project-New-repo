import { Injectable } from "@nestjs/common";
import { Pool } from "pg";

@Injectable()
export class HealthService {
  private pool: Pool | null = null;

  async check() {
    if (!this.pool) {
      const connectionString = process.env.DATABASE_URL;
      if (!connectionString) {
        return {
          status: "down",
          error: {
            database: {
              status: "down",
            },
          },
        };
      }
      this.pool = new Pool({ connectionString, max: 1 });
    }

    try {
      const result = await this.pool.query("SELECT 1");
      if (result.rows.length > 0) {
        return {
          status: "up",
          info: {
            database: {
              status: "up",
            },
          },
        };
      }
      throw new Error("No rows returned");
    } catch (error) {
      return {
        status: "down",
        error: {
          database: {
            status: "down",
            message: error instanceof Error ? error.message : "Unknown error",
          },
        },
      };
    }
  }
}
