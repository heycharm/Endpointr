import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Typography,
} from "@mui/material";
import { BrainCircuit, RefreshCw, Sparkles } from "lucide-react";

import {
  aiAnalysisService,
  type FailureAnalysisResult,
} from "../services/aiAnalysis.service";

interface AIAnalysisPanelProps {
  runId: string;
}

const confidenceColors = {
  low: "warning",
  medium: "info",
  high: "success",
} as const;

export default function AIAnalysisPanel({ runId }: AIAnalysisPanelProps) {
  const [analysis, setAnalysis] = useState<FailureAnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadSavedAnalysis = useCallback(async () => {
    setLoading(true);
    setError(null);
    setAnalysis(null);

    try {
      const response = await aiAnalysisService.getExecutionAnalysis(runId);
      setAnalysis(response.result);
    } catch (err: unknown) {
      const status =
        typeof err === "object" &&
        err !== null &&
        "response" in err &&
        typeof err.response === "object" &&
        err.response !== null &&
        "status" in err.response
          ? err.response.status
          : undefined;

      if (status !== 404) {
        setError("Failed to retrieve saved AI analysis.");
      }
    } finally {
      setLoading(false);
    }
  }, [runId]);

  const generateAnalysis = async () => {
    setGenerating(true);
    setError(null);

    try {
      const response = await aiAnalysisService.analyzeExecution(runId);
      setAnalysis(response.result);
    } catch (err: unknown) {
      const message =
        typeof err === "object" &&
        err !== null &&
        "response" in err &&
        typeof err.response === "object" &&
        err.response !== null &&
        "data" in err.response &&
        typeof err.response.data === "object" &&
        err.response.data !== null &&
        "message" in err.response.data &&
        typeof err.response.data.message === "string"
          ? err.response.data.message
          : "AI analysis could not be generated. Please try again.";

      setError(message);
    } finally {
      setGenerating(false);
    }
  };

  useEffect(() => {
    void loadSavedAnalysis();
  }, [loadSavedAnalysis]);

  return (
    <Box
      sx={{
        border: "1px solid #3B2D63",
        bgcolor: "#14111F",
        borderRadius: 3,
        p: { xs: 2, sm: 3 },
        mb: 3,
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 2,
          mb: 2,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <BrainCircuit size={21} color="#A78BFA" />

          <Box>
            <Typography sx={{ fontWeight: 700, fontSize: 14 }}>
              AI Failure Analysis
            </Typography>

            <Typography color="text.secondary" sx={{ fontSize: 11 }}>
              Understand failures with AI-powered insights
            </Typography>
          </Box>
        </Box>

        {analysis && (
          <Chip
            label="Analysis available"
            size="small"
            color="success"
            variant="outlined"
          />
        )}
      </Box>

      {loading ? (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, py: 3 }}>
          <CircularProgress size={19} sx={{ color: "#A78BFA" }} />
          <Typography color="text.secondary" sx={{ fontSize: 12 }}>
            Checking for saved analysis...
          </Typography>
        </Box>
      ) : (
        <>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          {!analysis && (
            <Box sx={{ py: 2 }}>
              <Typography color="text.secondary" sx={{ fontSize: 12, mb: 2 }}>
                Generate an AI analysis to identify root causes, understand
                failures and get recommended fixes.
              </Typography>

              <Button
                variant="contained"
                startIcon={
                  generating ? (
                    <CircularProgress size={16} color="inherit" />
                  ) : (
                    <Sparkles size={17} />
                  )
                }
                onClick={generateAnalysis}
                disabled={generating}
                sx={{
                  bgcolor: "#7C3AED",
                  "&:hover": { bgcolor: "#6D28D9" },
                  textTransform: "none",
                  fontWeight: 600,
                }}
              >
                {generating ? "Analyzing..." : "Generate AI Analysis"}
              </Button>
            </Box>
          )}

          {analysis && (
            <>
              <Box sx={{ mb: 2 }}>
                <Box
                  sx={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 1,
                    mb: 2,
                  }}
                >
                  <Chip
                    label={analysis.failureCategory}
                    size="small"
                    color="error"
                  />

                  <Chip
                    label={`Confidence: ${analysis.confidence}`}
                    size="small"
                    color={confidenceColors[analysis.confidence]}
                    variant="outlined"
                  />
                </Box>

                <Typography sx={{ fontWeight: 700, fontSize: 13, mb: 1 }}>
                  Summary
                </Typography>

                <Typography
                  color="text.secondary"
                  sx={{ fontSize: 13, lineHeight: 1.8 }}
                >
                  {analysis.summary}
                </Typography>
              </Box>

              <Divider sx={{ borderColor: "#3B2D63", my: 2 }} />

              <Typography sx={{ fontWeight: 700, fontSize: 13, mb: 1.5 }}>
                Explanation
              </Typography>

              <Typography
                color="text.secondary"
                sx={{ fontSize: 12, lineHeight: 1.8, mb: 2 }}
              >
                {analysis.explanation}
              </Typography>

              {analysis.rootCauses.length > 0 && (
                <AnalysisList
                  title="Root Causes"
                  items={analysis.rootCauses.map(
                    (cause) => `${cause.cause}\nEvidence: ${cause.evidence}`,
                  )}
                />
              )}

              <AnalysisList
                title="Recommended Fixes"
                items={analysis.recommendedFixes}
              />

              <AnalysisList
                title="Debugging Steps"
                items={analysis.debuggingSteps}
              />

              <AnalysisList
                title="Supporting Evidence"
                items={analysis.supportingEvidence}
              />

              <Divider sx={{ borderColor: "#3B2D63", my: 2 }} />

              <Button
                variant="outlined"
                size="small"
                startIcon={
                  generating ? (
                    <CircularProgress size={15} color="inherit" />
                  ) : (
                    <RefreshCw size={15} />
                  )
                }
                onClick={generateAnalysis}
                disabled={generating}
                sx={{
                  color: "#C4B5FD",
                  borderColor: "#6D28D9",
                  textTransform: "none",
                  "&:hover": { borderColor: "#A78BFA" },
                }}
              >
                {generating ? "Regenerating..." : "Regenerate Analysis"}
              </Button>
            </>
          )}
        </>
      )}
    </Box>
  );
}

function AnalysisList({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;

  return (
    <Box sx={{ mb: 2.5 }}>
      <Typography sx={{ fontWeight: 700, fontSize: 13, mb: 1.5 }}>
        {title}
      </Typography>

      <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
        {items.map((item, index) => (
          <Box
            key={`${title}-${index}`}
            sx={{
              display: "flex",
              gap: 1.5,
              alignItems: "flex-start",
            }}
          >
            <Box
              sx={{
                width: 6,
                height: 6,
                borderRadius: "50%",
                bgcolor: "#A78BFA",
                mt: 0.8,
                flexShrink: 0,
              }}
            />

            <Typography
              color="text.secondary"
              sx={{
                fontSize: 12,
                lineHeight: 1.8,
                whiteSpace: "pre-wrap",
              }}
            >
              {item}
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
