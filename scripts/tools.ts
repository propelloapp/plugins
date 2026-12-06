/** Generated reference for Propello MCP tools and app configuration. */
export const TOOLS = new Set([
  "whoami",
  "get_context",
  "get_skill",
  "list_apps",
  "create_app",
  "read_file",
  "edit_file",
  "undo_file_edit",
  "exec",
  "repl_eval",
  "git_commit",
  "git_push",
  "configure_app",
  "get_preview_url",
  "restart_preview",
  "rotate_preview_token",
  "screenshot",
  "list_env_vars",
  "set_env_var",
  "generate_secret",
  "delete_env_var",
  "release",
  "release_status",
  "rollback",
  "list_integrations",
  "list_domains",
  "search_domains",
  "link_domain",
  "verify_domain",
  "connect_domain",
  "get_domain_purchase_link",
  "report_problem"
]);

/** `use` primitives supported in propello.json release steps. */
export const PRIMITIVES = new Set([
  "d1.migrate",
  "deploy.candidate",
  "smoke",
  "switch"
]);

/** Integration types valid in propello.json. */
export const INTEGRATIONS = new Set([
  "d1",
  "r2",
  "turnstile",
  "secret",
  "ratelimit"
]);
