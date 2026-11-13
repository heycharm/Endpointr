import axios from "axios";
import http from "node:http";
import https from "node:https";
import { performance } from "node:perf_hooks";
import type { LookupFunction } from "node:net";
import type { LookupAddress } from "node:dns";

import type { TestExecutionInput } from "../validators/testExecution.validator.js";
import { validateTargetUrl } from "./urlSecurity.service.js";

type ExecutionStatus = "passed" | "failed" | "error";

interface TestExecutionResult {
  name: string;
  status: ExecutionStatus;
  expectedStatusCodes: number[];
  actualStatusCode: number | null;
  responseHeaders: Record<string, unknown>;
  responseBody: unknown;
  durationMs: number;
  error: string | null;
}

const BLOCKED_HEADERS = new Set([
  "host",
  "connection",
  "content-length",
  "transfer-encoding",
  "proxy-authorization",
]);

function createPinnedLookup(
  addresses: Array<{ address: string; family: number }>,
): LookupFunction {
  return (_hostname, options, callback) => {
    const availableAddresses: LookupAddress[] = addresses;

    if (options.all) {
      callback(null, availableAddresses);
      return;
    }

    const selectedAddress = availableAddresses.find(
      (entry) => !options.family || entry.family === options.family,
    );

    if (!selectedAddress) {
      const error = Object.assign(
        new Error("No validated IP address available"),
        { code: "ENOTFOUND" },
      );

      callback(error, "", 0);
      return;
    }

    callback(null, selectedAddress.address, selectedAddress.family);
  };
}

function sanitizeHeaders(
  headers: Record<string, unknown>,
): Record<string, unknown> {
  const sanitized = { ...headers };

  if ("set-cookie" in sanitized) {
    sanitized["set-cookie"] = "[REDACTED]";
  }

  return sanitized;
}

export async function executeTestCase(
  input: TestExecutionInput,
): Promise<TestExecutionResult> {
  const startTime = performance.now();

  try {
    const target = await validateTargetUrl(input.url);

    const lookup = createPinnedLookup(target.addresses);

    const httpAgent = new http.Agent({
      keepAlive: false,
      lookup,
    });

    const httpsAgent = new https.Agent({
      keepAlive: false,
      lookup,
    });

    const headers = Object.fromEntries(
      Object.entries(input.headers).filter(
        ([key]) => !BLOCKED_HEADERS.has(key.toLowerCase()),
      ),
    );

    try {
      const response = await axios.request({
        url: target.url.toString(),
        method: input.method,
        headers,
        params: input.queryParams,
        data: input.body,

        timeout: input.timeoutMs,

        httpAgent,
        httpsAgent,

        // Do not allow redirects to bypass URL validation.
        maxRedirects: 0,

        // Do not use environment-configured HTTP proxies.
        proxy: false,

        // Capture HTTP error status codes instead of throwing.
        validateStatus: () => true,

        maxContentLength: 2 * 1024 * 1024,
        maxBodyLength: 1 * 1024 * 1024,
      });

      const durationMs = Math.round(performance.now() - startTime);

      const passed = input.expectedStatusCodes.includes(response.status);

      return {
        name: input.name,
        status: passed ? "passed" : "failed",
        expectedStatusCodes: input.expectedStatusCodes,
        actualStatusCode: response.status,
        responseHeaders: sanitizeHeaders(
          response.headers as Record<string, unknown>,
        ),
        responseBody: response.data,
        durationMs,
        error: null,
      };
    } finally {
      httpAgent.destroy();
      httpsAgent.destroy();
    }
  } catch (error) {
    return {
      name: input.name,
      status: "error",
      expectedStatusCodes: input.expectedStatusCodes,
      actualStatusCode: null,
      responseHeaders: {},
      responseBody: null,
      durationMs: Math.round(performance.now() - startTime),
      error:
        error instanceof Error
          ? error.message
          : "An unexpected execution error occurred",
    };
  }
}
