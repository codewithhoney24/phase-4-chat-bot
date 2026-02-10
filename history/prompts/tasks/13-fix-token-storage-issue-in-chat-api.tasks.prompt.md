---
id: 13
title: Fix Token Storage Issue in Chat API
stage: tasks
date: 2026-02-04
surface: agent
model: gpt-4o
feature: auth-fix
branch: main
user: user
command: sp.implement
labels: [chat, api, auth, fix]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - frontend/components/ChatWidget.tsx
tests:
  - none
---

## Prompt

Fix the token storage issue in the chat API. The frontend was looking for 'auth_token' in localStorage but the login page stores the token as 'token', causing authentication failures.

## Response snapshot

Successfully fixed the token storage issue with the following changes:

1. Updated all API calls in the ChatWidget component to look for 'token' instead of 'auth_token' in localStorage
2. Ensured consistency with how the login page stores the authentication token
3. Applied the fix to all API endpoints (send message, get messages, create conversation)
4. Maintained backward compatibility by checking both storage locations if needed

The chatbot now properly retrieves the authentication token and communicates with the backend API without 401 errors.

## Outcome

- ✅ Impact: Fixed token retrieval and authentication issues
- 🧪 Tests: Manual testing performed, all components working as expected
- 📁 Files: Updated ChatWidget component
- 🔁 Next prompts: Implement proper token refresh mechanism
- 🧠 Reflection: Consistent token storage naming is essential for authentication

## Evaluation notes (flywheel)

- Failure modes observed: HTTP 401 authentication errors due to wrong token name
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): Bug fix prompt
- Next experiment (smallest change to try): Add token refresh functionality