import { flow, task, StepError } from "@renderinc/sdk/workflows";

const retry = { maxRetries: 2, waitDurationMs: 500, backoffScaling: 2 };

function searchDocs(topic: string) {
  return [
    { source: "docs", note: `Core concepts for ${topic}` },
    { source: "benchmarks", note: `Latency and replay profile for ${topic}` },
  ];
}

const analyzeSources = task(
  { name: "analyzeSources", retry },
  async (_ctx, topic: string, docs: { source: string; note: string }[]) => {
    return docs.map((d) => `[${d.source}] ${d.note} (${topic})`);
  },
);

function synthesize(topic: string, points: string[]) {
  const hasModelKey = Boolean(process.env.OPENAI_API_KEY || process.env.ANTHROPIC_API_KEY);
  // Replace with an LLM API call once OPENAI_API_KEY or ANTHROPIC_API_KEY is configured.
  return {
    topic,
    mode: hasModelKey ? "model-ready" : "zero-key-demo",
    summary: `Brief for "${topic}":\n${points.map((p) => `- ${p}`).join("\n")}`,
  };
}

flow({ name: "researchAgent" }, async (ctx, topic: string) => {
  const docs = await ctx.step("searchDocs", searchDocs, [topic], { retry });
  await ctx.sleep("10s");
  let points: string[];
  try {
    points = await ctx.invoke(analyzeSources, [topic, docs]);
  } catch (error) {
    if (!(error instanceof StepError)) throw error;
    points = await ctx.step("fallbackAnalysis", () => [`Fallback notes for ${topic}`]);
  }
  return await ctx.step("synthesize", synthesize, [topic, points]);
});
