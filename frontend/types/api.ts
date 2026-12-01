/**
 * TypeScript shapes of what the backend returns.
 * Keep these in sync with the Pydantic schemas in backend/app/schemas/.
 * (Later we can generate these automatically from FastAPI's OpenAPI spec,
 * which is a nice bit of irony for an API-debugging product.)
 */

export type HealthResponse = {
  status: "ok";
  version: string;
  database: "ok" | "unavailable";
};

export type Me = {
  id: string;
  email: string | null;
  created_at: string;
};
