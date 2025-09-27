import express from "express";
import cors from "cors";
import * as dotenv from "dotenv";
import { ChatPromptTemplate, MessagesPlaceholder } from "@langchain/core/prompts";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { AgentExecutor, createToolCallingAgent } from "langchain/agents";
import { TavilySearchResults } from "@langchain/community/tools/tavily_search";
import { HumanMessage, AIMessage } from "@langchain/core/messages";

import path from 'path';
import { fileURLToPath } from 'url';

// ES Module equivalent of __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve("../.env") });

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Connecting to the Google Generative AI API

const model = new ChatGoogleGenerativeAI({
  temperature: 0.7,
  model: "gemini-1.5-flash",
  apiKey: process.env.GOOGLE_API_KEY,
});

const prompt = ChatPromptTemplate.fromMessages([
  ["system", "You are a helpful assistant called Max."],
  new MessagesPlaceholder("chat_history"),
  ["human", "{input}"],
  new MessagesPlaceholder("agent_scratchpad"),
]);

const searchTool = new TavilySearchResults();
const tools = [searchTool];

const agent = await createToolCallingAgent({
  llm: model,
  tools,
  prompt,
});

const agentExecutor = new AgentExecutor({ agent, tools });

let chatHistory = [];

app.get("/", (req, res) => {
    res.sendFile(__dirname + "/index.html");
});

app.post("/chat", async (req, res) => {
  const { input } = req.body;

  try {
    const response = await agentExecutor.invoke({
      input,
      chat_history: chatHistory,
    });

    chatHistory.push(new HumanMessage(input));
    chatHistory.push(new AIMessage(response.output));

    res.json({ output: response.output });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
