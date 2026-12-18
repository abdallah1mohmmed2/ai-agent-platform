# Agent Development Guide

- Keep capabilities in separate NestJS modules.
- Treat model output and tool arguments as untrusted input.
- Never execute arbitrary code or destructive actions without explicit user approval and isolation.
- Keep secrets in environment variables; never commit real API keys.
- Validate external input with DTOs and add tests for new behavior.
- Read existing code before editing; make focused changes.
- Report exactly what was and was not tested.
- User-facing documentation should support Arabic where practical.