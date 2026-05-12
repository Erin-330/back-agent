---
name: back-agent
description: Backend development agent for building, reviewing, and shipping server/API code. Use when working on Express/Fastify/Nest endpoints, middleware, auth, validation, DB integration, or backend performance. Handles API scaffolding, code review, and deployment prep.
type: skill
---

# Back Agent Skill

## Purpose
Automates backend development tasks: API scaffolding, code review, error handling, and shipping.

## Triggers
- User asks to build or modify a REST API
- User asks to review backend code
- User asks to ship, deploy, or release backend changes
- User references `.ts`, `.js`, server routes, middleware, or controllers

## Capabilities
- Scaffold TypeScript + Express APIs
- Add CORS/auth/error-handling middleware
- Enforce consistent API response patterns
- Run build checks before shipping
- Commit and push via the ship command

## Usage
```
/shipr [optional commit message]  — build, commit, push, and open/update PR
```

