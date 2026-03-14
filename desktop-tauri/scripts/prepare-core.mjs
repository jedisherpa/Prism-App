#!/usr/bin/env node

import { spawnSync } from "node:child_process";
import {
  chmodSync,
  cpSync,
  existsSync,
  mkdirSync,
  openSync,
  closeSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const coreRoot = resolve(__dirname, "../..");

const serverDir = join(coreRoot, "server");
const collectorDir = join(coreRoot, "collector");
const frontendDir = join(coreRoot, "frontend");
const governanceDocsDir = join(
  coreRoot,
  "data",
  "metacanon",
  "governance-documents"
);
const serverPublicDir = join(serverDir, "public");
const frontendDistDir = join(frontendDir, "dist");
const prismaSchemaPath = join(serverDir, "prisma", "schema.prisma");
const prismaRuntimeSchemaPath = join(serverDir, "prisma", "runtime.prisma");
const runtimeRoot = join(coreRoot, "desktop-tauri", "runtime");
const runtimeCoreDir = join(runtimeRoot, "core");
const runtimeTemplateDir = join(runtimeRoot, "template");
const runtimeTemplateDbPath = join(runtimeTemplateDir, "anythingllm.db");
const runtimeServerDir = join(runtimeCoreDir, "server");
const runtimeCollectorDir = join(runtimeCoreDir, "collector");
const runtimeGovernanceDocsDir = join(
  runtimeCoreDir,
  "data",
  "metacanon",
  "governance-documents"
);
const runtimeBinDir = join(runtimeRoot, "bin");
const bundledNodePath = join(runtimeBinDir, "node");
const templateWorkspaceDir = "/tmp/anythingllm-desktop-template";
const templateStorageDir = join(templateWorkspaceDir, "storage");
const templateDbPath = join(templateStorageDir, "anythingllm.db");
const defaultTemplateSourceDbPath = process.env.HOME
  ? join(
      process.env.HOME,
      "Library",
      "Application Support",
      "com.sovereign.anythingllm.desktop",
      "storage",
      "anythingllm.db"
    )
  : "";
const shouldSkipInstall = process.argv.includes("--skip-install");
const shouldForceInstall = process.argv.includes("--install");

function run(command, args, cwd) {
  return runWithEnv(command, args, cwd, {});
}

function runWithEnv(command, args, cwd, extraEnv = {}) {
  const rendered = `${command} ${args.join(" ")}`;
  console.log(`\n> (${cwd}) ${rendered}`);
  const result = spawnSync(command, args, {
    cwd,
    stdio: "inherit",
    shell: process.platform === "win32",
    env: {
      ...process.env,
      ...extraEnv,
    },
  });

  if (result.error) {
    throw result.error;
  }

  if (typeof result.status === "number" && result.status !== 0) {
    throw new Error(`Command failed (${result.status}): ${rendered}`);
  }
}

function ensureCoreLayout() {
  const required = [serverDir, collectorDir, frontendDir, governanceDocsDir];
  for (const target of required) {
    if (!existsSync(target)) {
      throw new Error(`Missing required directory: ${target}`);
    }
  }
}

function installIfNeeded(name, dir) {
  const hasNodeModules = existsSync(join(dir, "node_modules"));
  if (shouldSkipInstall) {
    console.log(`Skipping dependency install for ${name} (--skip-install).`);
    return;
  }

  if (hasNodeModules && !shouldForceInstall) {
    console.log(`Dependencies already present for ${name}; skipping install.`);
    return;
  }

  run("npm", ["install"], dir);
}

function ensureRuntimeEnvFiles() {
  const serverEnvPath = join(serverDir, ".env");
  const collectorEnvPath = join(collectorDir, ".env");

  if (!existsSync(serverEnvPath)) {
    const serverEnv = [
      "SERVER_PORT=3001",
      "JWT_SECRET=local-desktop-jwt-secret-change-me",
      "SIG_KEY=local-desktop-signature-key-change-me-please",
      "SIG_SALT=local-desktop-signature-salt-change-me-please",
      "DISABLE_TELEMETRY=true",
      "",
    ].join("\n");
    writeFileSync(serverEnvPath, serverEnv, "utf8");
    console.log(`Created ${serverEnvPath}`);
  }

  if (!existsSync(collectorEnvPath)) {
    writeFileSync(
      collectorEnvPath,
      "# local collector env for desktop runtime\n",
      "utf8"
    );
    console.log(`Created ${collectorEnvPath}`);
  }
}

function ensureRuntimePrismaSchema() {
  const schema = readFileSync(prismaSchemaPath, "utf8");
  const runtimeSchema = schema.replace(
    /url\s*=\s*"file:\.\.\/storage\/anythingllm\.db"/,
    'url      = env("DATABASE_URL")'
  );

  if (runtimeSchema === schema) {
    throw new Error(
      `Failed to derive runtime Prisma schema from ${prismaSchemaPath}`
    );
  }

  writeFileSync(prismaRuntimeSchemaPath, runtimeSchema, "utf8");
  console.log(`Generated ${prismaRuntimeSchemaPath}`);
}

function syncFrontendIntoServerPublic() {
  if (!existsSync(frontendDistDir)) {
    throw new Error(
      `Frontend dist folder missing: ${frontendDistDir}. Frontend build likely failed.`
    );
  }

  rmSync(serverPublicDir, { recursive: true, force: true });
  mkdirSync(serverPublicDir, { recursive: true });
  cpSync(frontendDistDir, serverPublicDir, { recursive: true });
  console.log(`Synced ${frontendDistDir} -> ${serverPublicDir}`);
}

function resetRuntimeDir() {
  rmSync(runtimeRoot, { recursive: true, force: true });
  mkdirSync(runtimeCoreDir, { recursive: true });
  mkdirSync(runtimeBinDir, { recursive: true });
  mkdirSync(runtimeTemplateDir, { recursive: true });
}

function pruneRuntimeDir(dir) {
  const removable = [
    ".env",
    ".env.development",
    ".env.production",
    "__tests__",
    "documents",
    "storage",
    "vector-cache",
    "sslcert",
    "hotdir",
    ".cache",
  ];

  removable.forEach((entry) => {
    rmSync(join(dir, entry), { recursive: true, force: true });
  });
}

function copyPortableRuntime() {
  resetRuntimeDir();
  cpSync(serverDir, runtimeServerDir, { recursive: true });
  cpSync(collectorDir, runtimeCollectorDir, { recursive: true });
  cpSync(governanceDocsDir, runtimeGovernanceDocsDir, { recursive: true });
  cpSync(templateDbPath, runtimeTemplateDbPath);
  pruneRuntimeDir(runtimeServerDir);
  pruneRuntimeDir(runtimeCollectorDir);

  const hostNodePath = process.env.ANYTHINGLLM_NODE_BIN || process.execPath;
  const resolvedNodePath = realpathSync(hostNodePath);
  cpSync(resolvedNodePath, bundledNodePath);
  chmodSync(bundledNodePath, 0o755);
  console.log(`Bundled portable runtime in ${runtimeRoot}`);
}

function validateTemplateSourceDatabase(dbPath) {
  const result = spawnSync(
    "sqlite3",
    [
      dbPath,
      "select count(*) from workspaces; select count(*) from workspace_chats; select count(*) from workspace_agent_invocations; select count(*) from api_keys; select count(*) from users;",
    ],
    {
      encoding: "utf8",
    }
  );

  if (result.error || result.status !== 0) {
    throw new Error(`Failed to validate template database at ${dbPath}`);
  }

  const counts = result.stdout
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((value) => Number(value));

  if (counts.length !== 5 || counts.some((value) => Number.isNaN(value))) {
    throw new Error(`Unexpected validation output for template database at ${dbPath}`);
  }

  if (counts.some((value) => value !== 0)) {
    throw new Error(
      `Template database at ${dbPath} is not clean enough to bundle (expected zero workspaces/chats/agent runs/api keys/users).`
    );
  }
}

function prepareRuntimeTemplateDatabase() {
  rmSync(templateWorkspaceDir, { recursive: true, force: true });
  mkdirSync(templateStorageDir, { recursive: true });

  const preferredTemplateSource =
    process.env.ANYTHINGLLM_TEMPLATE_DB || defaultTemplateSourceDbPath;
  if (preferredTemplateSource && existsSync(preferredTemplateSource)) {
    try {
      validateTemplateSourceDatabase(preferredTemplateSource);
      cpSync(preferredTemplateSource, templateDbPath);
      return;
    } catch (error) {
      console.warn(
        `Skipping template database source ${preferredTemplateSource}: ${error.message}`
      );
      console.warn(
        "Falling back to a clean generated template database for packaging."
      );
    }
  }

  const databaseUrl = "file:///tmp/anythingllm-desktop-template/storage/anythingllm.db";
  const prismaCli = join(serverDir, "node_modules", "prisma", "build", "index.js");

  // Prisma's SQLite schema engine on macOS can fail to initialize a brand-new
  // datasource unless the target file already exists.
  closeSync(openSync(templateDbPath, "a"));

  runWithEnv(
    process.execPath,
    [prismaCli, "db", "push", "--schema", prismaRuntimeSchemaPath, "--skip-generate", "--accept-data-loss"],
    serverDir,
    {
      DATABASE_URL: databaseUrl,
      STORAGE_DIR: templateStorageDir,
      DISABLE_TELEMETRY: "true",
    }
  );

  runWithEnv(process.execPath, ["prisma/seed.js"], serverDir, {
    DATABASE_URL: databaseUrl,
    STORAGE_DIR: templateStorageDir,
    DISABLE_TELEMETRY: "true",
  });

  if (!existsSync(templateDbPath)) {
    throw new Error(`Template database was not created at ${templateDbPath}`);
  }
}

function main() {
  ensureCoreLayout();
  installIfNeeded("server", serverDir);
  installIfNeeded("collector", collectorDir);
  installIfNeeded("frontend", frontendDir);
  ensureRuntimeEnvFiles();
  ensureRuntimePrismaSchema();
  prepareRuntimeTemplateDatabase();
  run("npm", ["run", "build"], frontendDir);
  syncFrontendIntoServerPublic();
  copyPortableRuntime();
  console.log("\nCore runtime preparation complete.");
}

main();
