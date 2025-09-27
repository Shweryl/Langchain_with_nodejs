import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { PromptTemplate } from "@langchain/core/prompts";
import { ChatPromptTemplate } from "@langchain/core/prompts";

import * as dotenv from "dotenv";
dotenv.config();

const model = new ChatGoogleGenerativeAI({
    temperature: 0.7,
    model: "gemini-1.5-flash",
    apiKey: process.env.GOOGLE_API_KEY,
    verbose: false,
});

// const prompt = PromptTemplate.fromTemplate('You are comedian and tell me a joke based on the following word {topic}');
const prompt = ChatPromptTemplate.fromMessages([
    ["system", "You are comedian and tell me a joke based on the following word {topic}"],
    ["human", "{topic}"]
])

const chain = prompt.pipe(model);

const response = await chain.invoke({ topic: "dog" });

console.log(response);

