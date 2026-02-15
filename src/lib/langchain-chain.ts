import { z } from "zod";
import { ChatOpenAI } from "@langchain/openai";
import {
  ChatPromptTemplate,
  MessagesPlaceholder,
} from "@langchain/core/prompts";
import { HumanMessage, AIMessage } from "@langchain/core/messages";
import { SYSTEM_PROMPT_TEXT } from "./system-prompt";

const CorrectionSchema = z.object({
  original: z
    .string()
    .describe("What the user said (the incorrect part)"),
  corrected: z
    .string()
    .describe("The corrected version"),
  explanation: z
    .string()
    .describe("Brief explanation of the grammar/vocabulary rule"),
});

const ChatResponseSchema = z.object({
  reply: z
    .string()
    .describe("Your conversational response to the user"),
  corrections: z
    .array(CorrectionSchema)
    .describe(
      "List of grammar, vocabulary, or pronunciation corrections. Empty array if none needed."
    ),
});

const prompt = ChatPromptTemplate.fromMessages([
  ["system", "{systemPrompt}"],
  new MessagesPlaceholder("history"),
]);

export async function invokeChatChain(
  apiKey: string,
  messages: { role: string; content: string }[]
) {
  const model = new ChatOpenAI({
    openAIApiKey: apiKey,
    modelName: "gpt-4o-mini",
  });

  const structuredModel = model.withStructuredOutput(ChatResponseSchema);
  const chain = prompt.pipe(structuredModel);

  const recentMessages = messages.slice(-20);
  const history = recentMessages.map((m) =>
    m.role === "user"
      ? new HumanMessage(m.content)
      : new AIMessage(m.content)
  );

  const result = await chain.invoke({
    systemPrompt: SYSTEM_PROMPT_TEXT,
    history,
  });

  return {
    reply: result.reply,
    corrections: result.corrections,
  };
}
