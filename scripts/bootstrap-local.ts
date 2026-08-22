import { execSync } from "child_process";
import fs from "fs";
import path from "path";

function run(command: string) {
  console.log(`\n> ${command}`);
  execSync(command, { stdio: "inherit", cwd: path.resolve(__dirname, "..") });
}

async function bootstrap() {
  console.log("=================================================================");
  console.log("AI Sales Agent Platform - Local Developer Bootstrap");
  console.log("=================================================================");

  // 1. Ensure .env exists
  const envPath = path.resolve(__dirname, "../.env");
  const envExamplePath = path.resolve(__dirname, "../.env.example");

  if (!fs.existsSync(envPath) && fs.existsSync(envExamplePath)) {
    console.log("Creating .env from .env.example...");
    fs.copyFileSync(envExamplePath, envPath);
  }

  // 2. Start Docker Containers
  console.log("\nStarting Docker infrastructure (PostgreSQL 16 pgvector, Redis 7, MinIO)...");
  try {
    run("docker compose -f docker/docker-compose.yml up -d");
  } catch {
    console.warn("Docker command failed. Please make sure Docker Desktop is running.");
  }

  // 3. Generate Prisma Client
  console.log("\nGenerating Prisma ORM Client...");
  run("pnpm --filter @lead/database db:generate");

  console.log("\nLocal environment bootstrap completed successfully!");
  console.log("To seed database: pnpm db:seed");
  console.log("To start dev servers: pnpm dev");
}

bootstrap().catch(console.error);
