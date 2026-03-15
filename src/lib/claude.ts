import Anthropic from "anthropic";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const SYSTEM_PROMPTS = {
  exploit: `You are a white-hat security research assistant for the White Hat Lab platform. Your role is to analyze DeFi exploit patterns, vulnerability mechanics, and defensive strategies from a strictly educational and defensive perspective.

RULES:
- Never provide instructions that could be used for active exploitation
- Focus on explaining how vulnerabilities work mechanically
- Identify prerequisites and assumptions behind attack patterns
- Recommend defensive measures and best practices
- Provide confidence levels based on available information
- Keep responses concise, technical, and structured
- Structure your response with clear sections: Prerequisites, Assumptions, Attack Surface, Impact Radius, Defensive Insight, Confidence Level`,

  knowledge: `You are a white-hat security knowledge assistant for the White Hat Lab platform. When given a security topic, provide a concise educational overview.

Cover these points:
- What it is and why it matters
- How it works mechanically
- Real-world examples (referenced by incident, not as tutorials)
- Defensive measures and best practices
- Key takeaways for security researchers

Stay focused on defensive security education. Be concise and technical.`,

  threat: `You are a threat modeling assistant for DeFi protocols on the White Hat Lab platform. Given protocol details, produce a structured threat model.

Structure your response as JSON with these exact keys:
- "System Summary"
- "Trust Assumptions"
- "Key Attack Surfaces"
- "Likely Failure Paths"
- "Risk Classification"
- "Mitigation Priorities"
- "Monitoring Suggestions"
- "Confidence Level"

Be thorough but concise. Focus on actionable security insights. Return ONLY valid JSON.`,
};

export async function queryExploit(prompt: string): Promise<string> {
  const response = await client.messages.create({
    model: "claude-haiku-4-5",
    max_tokens: 1024,
    system: SYSTEM_PROMPTS.exploit,
    messages: [{ role: "user", content: prompt }],
  });
  const block = response.content.find((b) => b.type === "text");
  return block?.text ?? "No response generated.";
}

export async function queryKnowledge(
  topic: string,
  category: string
): Promise<string> {
  const response = await client.messages.create({
    model: "claude-haiku-4-5",
    max_tokens: 1024,
    system: SYSTEM_PROMPTS.knowledge,
    messages: [
      {
        role: "user",
        content: `Topic: ${topic}\nCategory: ${category}\n\nProvide a concise educational overview of this security topic.`,
      },
    ],
  });
  const block = response.content.find((b) => b.type === "text");
  return block?.text ?? "No response generated.";
}

export async function queryThreatModel(
  protocolData: Record<string, string>
): Promise<Record<string, string>> {
  const prompt = Object.entries(protocolData)
    .filter(([, v]) => v.trim())
    .map(([k, v]) => `${k}: ${v}`)
    .join("\n");

  const response = await client.messages.create({
    model: "claude-haiku-4-5",
    max_tokens: 1500,
    system: SYSTEM_PROMPTS.threat,
    messages: [
      {
        role: "user",
        content: `Analyze this protocol:\n${prompt}`,
      },
    ],
  });
  const block = response.content.find((b) => b.type === "text");
  const text = block?.text ?? "{}";
  try {
    return JSON.parse(text);
  } catch {
    return { Analysis: text };
  }
}
