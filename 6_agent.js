import { ChatPromptTemplate, MessagesPlaceholder } from "@langchain/core/prompts";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import * as dotenv from 'dotenv';
import { AgentExecutor, createOpenAIFunctionsAgent, createToolCallingAgent } from "langchain/agents";
import { TavilySearchResults } from "@langchain/community/tools/tavily_search";
import readline from "readline";
import { HumanMessage, AIMessage } from "@langchain/core/messages";
dotenv.config();

const model = new ChatGoogleGenerativeAI({
    temperature: 0.7,
    model: "gemini-1.5-flash",
    apiKey: process.env.GOOGLE_API_KEY,
    verbose: false
});

const prompt = ChatPromptTemplate.fromMessages([
    ("system", "You are a helpful assistant callded Max."),
    new MessagesPlaceholder("chat_history"),
    ("human", "{input}"),
    new MessagesPlaceholder("agent_scratchpad"),
]);

const searchTool = new TavilySearchResults();
const tools = [searchTool];

const agent = await createToolCallingAgent({
    llm: model,
    tools,
    prompt
})

const agentExecuter = new AgentExecutor({
    agent,
    tools
})

const chatHistory = [];

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const askQuestion = () => {
    rl.question("User: ", async (input) => {
        if(input.toLowerCase() === "exit"){
            rl.close();
            return;
        }

        const response = await agentExecuter.invoke({
            input,
            chat_history: chatHistory
        })
        console.log("Agent: ", response.output);
        chatHistory.push(new HumanMessage(input));
        chatHistory.push(new AIMessage(response.output));

        

        askQuestion();
    })
}

askQuestion();

