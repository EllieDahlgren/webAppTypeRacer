import axios from "axios";
import type { FieldErrors } from "../types/api";

export interface ParsedError {
  message: string;
  fields: FieldErrors;
}

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

function toFieldErrors(source: Record<string, unknown>): FieldErrors {
  const fields: FieldErrors = {};
  for (const [key, value] of Object.entries(source)) {
    if (Array.isArray(value)) fields[key] = value.map(String);
    else if (typeof value === "string") fields[key] = [value];
  }
  return fields;
}

export function parseApiError(error: unknown): ParsedError {
  if (!axios.isAxiosError(error)) {
    return { message: "Something went wrong. Please try again.", fields: {} };
  }
  if (!error.response) {
    return { message: "Cannot reach the server. Is it running?", fields: {} };
  }

  const { status } = error.response;
  const body: unknown = error.response.data;

  if (status === 400 && isRecord(body)) {
    // New shape puts field errors under "details"; older responses are the fields themselves
    const fields = toFieldErrors(isRecord(body.details) ? body.details : body);
    const general = [
      ...(fields.detail ?? []),
      ...(fields.non_field_errors ?? []),
    ];
    delete fields.detail;
    delete fields.non_field_errors;
    return {
      message:
        general.length > 0
          ? general.join(" ")
          : "Please fix the problems below.",
      fields,
    };
  }
  if (status === 401)
    return { message: "Incorrect username or password.", fields: {} };
  if (status === 403)
    return { message: "You are not allowed to do that.", fields: {} };
  if (status === 404)
    return { message: "That could not be found.", fields: {} };
  if (status >= 500)
    return {
      message: "The server had a problem. Try again shortly.",
      fields: {},
    };
  return { message: "Something went wrong. Please try again.", fields: {} };
}
