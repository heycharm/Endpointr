import { useState } from "react";
import axios from "axios";

import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  MenuItem,
  Paper,
  Select,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";

import { Play, RotateCcw, Copy, Check } from "lucide-react";
import { apiClient } from "../../services/api";

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

type RequestTab = "params" | "headers" | "body";

export default function APIWorkspace() {
  const [method, setMethod] = useState<HttpMethod>("GET");
  const [url, setUrl] = useState(
    "https://jsonplaceholder.typicode.com/users/1",
  );

  const [activeTab, setActiveTab] = useState<RequestTab>("params");

  const [queryParams, setQueryParams] = useState("{}");
  const [headers, setHeaders] = useState("{}");
  const [body, setBody] = useState("{}");

  const [loading, setLoading] = useState(false);
  const [responseData, setResponseData] = useState<any>(null);
  const [duration, setDuration] = useState<number | null>(null);
  const [error, setError] = useState("");

  const [responseTab, setResponseTab] = useState<"body" | "headers" | "tests">(
    "body",
  );

  const [copiedItem, setCopiedItem] = useState("");

  const handleExecute = async () => {
    setLoading(true);
    setError("");
    setResponseData(null);
    setDuration(null);

    const startTime = performance.now();

    try {
      const parsedHeaders = JSON.parse(headers);
      const parsedParams = JSON.parse(queryParams);
      const parsedBody = JSON.parse(body);

      if (!url.trim()) {
        throw new Error("Please enter a request URL.");
      }

      if (
        typeof parsedHeaders !== "object" ||
        parsedHeaders === null ||
        Array.isArray(parsedHeaders)
      ) {
        throw new Error("Headers must be a JSON object.");
      }

      if (
        typeof parsedParams !== "object" ||
        parsedParams === null ||
        Array.isArray(parsedParams)
      ) {
        throw new Error("Query parameters must be a JSON object.");
      }

      const payload = {
        name: `${method} ${url}`,
        method,
        url: url.trim(),
        headers: parsedHeaders,
        queryParams: parsedParams,
        body: method === "GET" || method === "DELETE" ? undefined : parsedBody,
        expectedStatusCodes: [200],
        timeoutMs: 15000,
      };

      const response = await apiClient.post("/api/test-execution/run", payload);

      setResponseData(response.data);
      setDuration(Math.round(performance.now() - startTime));
    } catch (err: any) {
      setDuration(Math.round(performance.now() - startTime));

      if (axios.isAxiosError(err)) {
        setResponseData(err.response?.data ?? null);
        setError(
          err.response
            ? "The execution service returned an error."
            : "Unable to connect to the execution service.",
        );
      } else {
        setError(err.message || "Something went wrong.");
      }
    } finally {
      setLoading(false);
    }
  };

const executionResult = responseData?.result ?? responseData;

const targetStatus = executionResult?.actualStatusCode;
const testStatus = executionResult?.status;

const responseBody = executionResult?.responseBody ?? {};
const responseHeaders = executionResult?.responseHeaders ?? {};

const testResults = {
  name: executionResult?.name,
  status: executionResult?.status,
  expectedStatusCodes: executionResult?.expectedStatusCodes,
  actualStatusCode: executionResult?.actualStatusCode,
  durationMs: executionResult?.durationMs,
  error: executionResult?.error,
};

const handleCopy = async (value: unknown, label: string) => {
  try {
    await navigator.clipboard.writeText(
      typeof value === "string" ? value : JSON.stringify(value, null, 2),
    );

    setCopiedItem(label);
  } catch {
    setError("Unable to copy. Please check clipboard permissions.");
  }
};
  return (
    <Box sx={{ p: { xs: 2, md: 3 }, color: "text.primary" }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 700 }}>
          API Workspace
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          Build, execute and inspect your API requests.
        </Typography>
      </Box>

      <Paper
        sx={{
          p: 2,
          bgcolor: "#111114",
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 3,
        }}
      >
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
          <Select
            value={method}
            onChange={(event) => setMethod(event.target.value as HttpMethod)}
            size="small"
            sx={{ minWidth: 110, fontWeight: 600 }}
          >
            {["GET", "POST", "PUT", "PATCH", "DELETE"].map((item) => (
              <MenuItem key={item} value={item}>
                {item}
              </MenuItem>
            ))}
          </Select>

          <TextField
            fullWidth
            size="small"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="Enter request URL"
          />

          <Button
            variant="contained"
            onClick={handleExecute}
            disabled={loading}
            startIcon={
              loading ? (
                <CircularProgress size={16} color="inherit" />
              ) : (
                <Play size={16} />
              )
            }
            sx={{ minWidth: 120, px: 3 }}
          >
            {loading ? "Running" : "Execute"}
          </Button>
        </Stack>
      </Paper>

      <Paper
        sx={{
          mt: 2,
          bgcolor: "#111114",
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 3,
          overflow: "hidden",
        }}
      >
        <Tabs
          value={activeTab}
          onChange={(_, value) => setActiveTab(value)}
          sx={{
            px: 2,
            borderBottom: "1px solid",
            borderColor: "divider",
          }}
        >
          <Tab value="params" label="Params" />
          <Tab value="headers" label="Headers" />
          <Tab value="body" label="Body" />
        </Tabs>

        <Box sx={{ p: 2 }}>
          {activeTab === "params" && (
            <TextField
              fullWidth
              multiline
              minRows={5}
              label="Query Parameters (JSON)"
              value={queryParams}
              onChange={(event) => setQueryParams(event.target.value)}
              placeholder={'{\n  "userId": 1\n}'}
            />
          )}

          {activeTab === "headers" && (
            <TextField
              fullWidth
              multiline
              minRows={5}
              label="Request Headers (JSON)"
              value={headers}
              onChange={(event) => setHeaders(event.target.value)}
              placeholder={'{\n  "Content-Type": "application/json"\n}'}
            />
          )}

          {activeTab === "body" && (
            <TextField
              fullWidth
              multiline
              minRows={5}
              label="Request Body (JSON)"
              value={body}
              onChange={(event) => setBody(event.target.value)}
              placeholder={'{\n  "name": "John"\n}'}
              disabled={method === "GET" || method === "DELETE"}
            />
          )}
        </Box>
      </Paper>

      <Box
        sx={{
          mt: 3,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: 600 }}>
          Response
        </Typography>

        <Button
          size="small"
          color="inherit"
          startIcon={<RotateCcw size={15} />}
          onClick={() => {
            setResponseData(null);
            setDuration(null);
            setError("");
            setCopiedItem("");
          }}
        >
          Clear
        </Button>
      </Box>

      <Paper
        sx={{
          mt: 1.5,
          bgcolor: "#111114",
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 3,
          overflow: "hidden",
        }}
      >
        {loading ? (
          <Stack
            spacing={1}
            sx={{
              minHeight: 220,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <CircularProgress size={28} />
            <Typography variant="body2" color="text.secondary">
              Executing your request...
            </Typography>
          </Stack>
        ) : error ? (
          <Box sx={{ p: 2 }}>
            <Alert severity="error">{error}</Alert>
          </Box>
        ) : responseData !== null ? (
          <>
            <Box
              sx={{
                p: 2,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: 2,
              }}
            >
              <Stack
                direction="row"
                spacing={1}
                sx={{ alignItems: "center" }}
              >
                <Chip
                  label={
                    targetStatus
                      ? `${targetStatus} ${
                          targetStatus === 200
                            ? "OK"
                            : targetStatus === 404
                              ? "Not Found"
                              : ""
                        }`
                      : "No HTTP Status"
                  }
                  color={
                    targetStatus >= 200 && targetStatus < 300
                      ? "success"
                      : "error"
                  }
                  size="small"
                />

                <Chip
                  label={testStatus?.toUpperCase() ?? "UNKNOWN"}
                  color={testStatus === "passed" ? "success" : "error"}
                  size="small"
                  variant="outlined"
                />
              </Stack>

              <Typography variant="caption" color="text.secondary">
                {executionResult?.durationMs ?? duration ?? 0} ms
              </Typography>
            </Box>

            <Divider />

            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                borderBottom: "1px solid",
                borderColor: "divider",
                pr: 2,
              }}
            >
              <Tabs
                value={responseTab}
                onChange={(_, value) => setResponseTab(value)}
              >
                <Tab value="body" label="Body" />
                <Tab value="headers" label="Headers" />
                <Tab value="tests" label="Test Results" />
              </Tabs>

              <Button
                size="small"
                color="inherit"
                startIcon={
                  copiedItem === responseTab ? (
                    <Check size={15} />
                  ) : (
                    <Copy size={15} />
                  )
                }
                onClick={() =>
                  handleCopy(
                    responseTab === "body"
                      ? responseBody
                      : responseTab === "headers"
                        ? responseHeaders
                        : testResults,
                    responseTab,
                  )
                }
              >
                {copiedItem === responseTab ? "Copied" : "Copy"}
              </Button>
            </Box>

            <Box sx={{ p: 2 }}>
              <Box
                component="pre"
                sx={{
                  m: 0,
                  p: 2,
                  minHeight: 180,
                  maxHeight: 500,
                  overflow: "auto",
                  bgcolor: "#09090B",
                  borderRadius: 2,
                  fontSize: 12,
                  lineHeight: 1.8,
                  fontFamily: "monospace",
                  color: "#D4D4D8",
                  whiteSpace: "pre-wrap",
                  overflowWrap: "anywhere",
                }}
              >
                {JSON.stringify(
                  responseTab === "body"
                    ? responseBody
                    : responseTab === "headers"
                      ? responseHeaders
                      : testResults,
                  null,
                  2,
                )}
              </Box>
            </Box>
          </>
        ) : (
          <Stack
            sx={{
              minHeight: 220,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Typography variant="body2" color="text.secondary">
              Send a request to see the response here.
            </Typography>
          </Stack>
        )}
      </Paper>
    </Box>
  );
}
