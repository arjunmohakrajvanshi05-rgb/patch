"""Pydantic schemas = the shapes of data going IN and OUT of the API.

Models (app/models) describe the database. Schemas describe the API contract.
Keeping them separate means we can change one without leaking the other
(e.g. never accidentally returning an internal column to the browser).
"""
