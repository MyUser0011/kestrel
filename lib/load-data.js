"use strict";
// Loads the locked policy and evidence from Vercel Global Config (formerly Edge Config).
// The connection string is in GLOBAL_CONFIG (new stores) or EDGE_CONFIG (stores connected before the rename).
// Locally (no connection string and not on Vercel) it falls back to data/edge-config.local.json.
const fs = require("fs");
const path = require("path");

const NEED = ["breach_policy", "incident_timeline", "access_log_extract", "actor_register", "subject_register", "data_inventory", "notice_templates"];

function connectionString() {
  return process.env.GLOBAL_CONFIG || process.env.EDGE_CONFIG || "";
}

async function loadData() {
  let all;
  const conn = connectionString();
  if (conn) {
    const mod = await import("@vercel/global-config");
    all = await mod.createClient(conn).getAll();
  } else if (process.env.VERCEL) {
    throw new Error("GLOBAL_CONFIG is not set: connect the Global Config to this project (Storage, then the store, then Projects, then Connect) and redeploy.");
  } else {
    all = JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", "edge-config.local.json"), "utf8"));
  }
  const missing = NEED.filter((k) => !all || all[k] === undefined);
  if (missing.length) throw new Error("Global Config is missing items: " + missing.join(", "));
  return {
    policy: all.breach_policy,
    timeline: all.incident_timeline,
    log: all.access_log_extract,
    actors: all.actor_register,
    subjects: all.subject_register,
    inventory: all.data_inventory,
    templates: all.notice_templates,
  };
}

module.exports = { loadData, connectionString };
