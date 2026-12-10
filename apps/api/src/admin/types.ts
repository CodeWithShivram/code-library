import type { Context } from 'hono';
import type { ApiBindings } from '../config/environment';

export type AdminBindings = ApiBindings & {
  ADMIN_DB?: D1Database;
  AUTHORIZED_GITHUB_ACCOUNT_ID?: string;
  GITHUB_OAUTH_CLIENT_ID?: string;
  GITHUB_OAUTH_CLIENT_SECRET?: string;
  CONTENT_SOURCE?: string;
  LOCAL_CONTENT_TOKEN?: string;
  GITHUB_APP_ID?: string;
  GITHUB_INSTALLATION_ID?: string;
  GITHUB_APP_PRIVATE_KEY?: string;
  GITHUB_PUBLISH_ENABLED?: string;
  GEMINI_API_KEY?: string;
  GEMINI_MODEL?: string;
};
export type AdminContext = Context<{ Bindings: AdminBindings }>;
export type Session = { accountId: number; login: string; csrf: string };
