import { ChatGoogleGenerativeAI } from "@langchain/google-genai";

import { ChatPromptTemplate } from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { ConversationChain } from "langchain/chains";
import { BufferMemory } from 'langchain/memory';
import { UpstashRedisChatMessageHistory } from "@langchain/community/stores/message/upstash_redis";


import * as dotenv from "dotenv";
dotenv.config();

const model = new ChatGoogleGenerativeAI({
    temperature: 0.7,
    model: "gemini-1.5-flash",
    apiKey: process.env.GOOGLE_API_KEY,
    verbose: false,
});

const prompt = ChatPromptTemplate.fromTemplate(
    "You are an AI assitant. History : {history} {input}"
);

const upstashChatHistory = new UpstashRedisChatMessageHistory({
    sessionId: "chat1",
    config: {
        url: process.env.UPSTASH_REDIS_REST_URL,
        token: process.env.UPSTASH_REDIS_REST_TOKEN,
    }
});

const memory = new BufferMemory({
    memoryKey: "history",
    chatHistory: upstashChatHistory,
})


//Using Chain Class
const chain = new ConversationChain({
    llm: model,
    prompt,
    memory,

})



//Using LCEL
//const parsar = new StringOutputParser();
//const chain = prompt.pipe(model).pipe(parsar);

console.log(await memory.loadMemoryVariables());

const res1 = await chain.invoke({ input: "My name is shwe zin." });

console.log(res1);

console.log(await memory.loadMemoryVariables());

const res2 = await chain.invoke({ input: "What is my name?" });

console.log(res2);