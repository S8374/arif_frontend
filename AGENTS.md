<!-- BEGIN:nextjs-agent-rules -->

# STRICT PROJECT AGENT RULES

**FIRST READ THESE RULES COMPLETELY, THEN START WORKING.**

> **DO NOT skip, ignore, reorder, reinterpret, or bypass any rule.**

1. **Clean Code Structure**

   * Follow proper software-engineering practices.
   * Split large code into small, focused files.
   * Use simple and logical folder structures.
   * Reuse existing functions and components whenever possible.

2. **Next.js Server-Side Performance**

   * Prefer **Server Components and server-side rendering** where appropriate.
   * Keep client-side JavaScript minimal.
   * Use client components only when interactivity requires them.
   * Optimize pages for fast loading and performance.

3. **Shadcn Design System**

   * Use **shadcn/ui** components and color system.
   * Define the project's global colors/theme centrally.
   * Use shadcn color names/variables instead of hardcoded colors throughout the application.

4. **Reusable Components & Functions**

   * Build reusable components, hooks, utilities, and functions.
   * Avoid duplicate code.
   * Follow the existing project patterns before creating new implementations.

5. **Loading, Skeleton & UX**

   * Properly handle loading, error, empty, and pending states.
   * Use appropriate **Skeleton UI** instead of unnecessary blank screens.
   * Keep the UI responsive and smooth during data fetching.

6. **Offline & Cached Data**

   * Design appropriate pages/data flows with an **offline-first / cache-aware approach** where practical.
   * Previously loaded and safely cacheable data should remain available when the network becomes unavailable.
   * Show cached/stale data with a clear offline/stale state when appropriate.
   * Do not pretend fresh data is available when the server cannot be reached.
   * Use appropriate Next.js/browser caching or client-side persistence based on the data type and security requirements.
   * Do NOT cache sensitive or user-specific data insecurely.

7. **Code Quality**

   * After completing work, run **Prettier** and format the code.
   * Fix **ESLint** issues.
   * Fix **TypeScript (TSC)** errors.
   * Verify the implementation before considering the task complete.

8. **Do Not Change Requirements**

   * Never change existing requirements, architecture, functionality, design decisions, or project structure without permission.
   * If something is unclear, conflicting, or does not match the project requirements:
     **STOP and ask the user before changing it.**

7. When complete worked must me explabe in root.worked.responsibility.md file.

## Worked Complete

Before reporting the work as complete:

```text
--> Initialized shadcn/ui with Tailwind CSS v4, configured components.json and added button component.
--> Completed Redux and Axios setup error fixes, and followed agent instructions.
```

<!-- END:nextjs-agent-rules -->
