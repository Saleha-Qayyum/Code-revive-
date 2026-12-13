# CodeRevive

**Revive broken tutorial projects and understand every fix.**

Live demo : https://code-revive.netlify.app/


## Problem
Learners follow a tutorial correctly, but the project fails because libraries or setup have changed. Copying an AI answer may fix it without teaching them anything.

## What it does
1. Runs a public GitHub project in an isolated sandbox (install, build, test).
2. If a step fails, Gemini reads the real error logs and files, then explains the cause and what to learn.
3. The learner approves or rejects the proposed fix.
4. An approved fix is applied in a fresh sandbox at the same commit, and the checks run again.

The pass or fail result comes from exit codes, not from the AI. The original repository is never changed.

## Human + Tech
The learner stays in control: the app explains the change and waits for approval before testing it.

## Stack
- Frontend: built with Native.Builder
- Backend: Supabase Edge Function (`recover-project`)
- Sandbox: Sandcovery
- AI: Gemini API

## Setup
1. Create a Supabase project.
2. Add the secrets `GEMINI_API_KEY` and `SANDCOVERY_API_KEY`.
3. Deploy `supabase/functions/recover-project/index.ts`.
4. Connect the frontend to that Supabase project.

## Limitations
- Public npm projects with `package.json` in the root folder only.
- "Passed" means the available checks succeeded. It does not prove the app runs.
- AI suggestions can be wrong, so review them before approving.
- Large projects may exceed the function's time limit.
- The demo has no sign-in or rate limiting.

## Demo project
https://github.com/Saleha-Qayyum/old-router-tutorial is a deliberately broken example prepared for this demo.

## Planned
Support for more package managers, longer background jobs, and an MCP server.
