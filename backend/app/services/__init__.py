"""Services = business logic. Routes stay thin: they parse the request, call a
service, and return the result. That makes logic reusable (later, the AI agent's
tools will call these same services) and easy to test without HTTP."""
