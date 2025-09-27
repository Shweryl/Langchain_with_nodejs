import { ChatPromptTemplate, MessagesPlaceholder } from "@langchain/core/prompts";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import * as dotenv from 'dotenv';
import { AgentExecutor, createOpenAIFunctionsAgent, createToolCallingAgent } from "langchain/agents";
import { TavilySearchResults } from "@langchain/community/tools/tavily_search";
import readline from "readline";
import { HumanMessage, AIMessage } from "@langchain/core/messages";
import { createStuffDocumentsChain } from "langchain/chains/combine_documents";
import { PlaywrightWebBaseLoader } from "@langchain/community/document_loaders/web/playwright";
import { RecursiveCharacterTextSplitter } from 'langchain/text_splitter';
import { HuggingFaceTransformersEmbeddings } from "@langchain/community/embeddings/huggingface_transformers";
import { createRetrievalChain } from "langchain/chains/retrieval";
import { Chroma } from "@langchain/community/vectorstores/chroma";
// import {createRetrieverTool} from "langchain/tools"
import { createRetrieverTool } from "langchain/tools/retriever";


dotenv.config();

const model = new ChatGoogleGenerativeAI({
    temperature: 0.7,
    model: "gemini-1.5-flash",
    apiKey: process.env.GOOGLE_API_KEY,
    verbose: false
});


const prompt = ChatPromptTemplate.fromMessages([
    ("system", "You are a helpful assistant called Max. You have access to a tool for finding information about Langchain Expression Language (LCEL). Use this tool whenever the user asks a question about LCEL. Do not use any other tool for LCEL-related questions. For general questions, you can use other tools or your internal knowledge."),
    new MessagesPlaceholder("chat_history"),
    ("human", "{input}"),
    new MessagesPlaceholder("agent_scratchpad"),
]);

const loader = new PlaywrightWebBaseLoader("https://python.langchain.com/docs/concepts/lcel/");
const docs = await loader.load();
const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 3000,
    chunkOverlap: 50,
});
const splitDocs = await splitter.splitDocuments(docs);

// 3. Instantiate Embeddings Model
const embeddings = new HuggingFaceTransformersEmbeddings({
    model: "./models/all-MiniLM-L6-v2",
});

// 4. Create the Vector Store
const vectorStore = await Chroma.fromDocuments(
    splitDocs,
    embeddings,
    {
        numDimensions: 384, // The number for dimension that vector will be stored
    }
);

// 5. Create the Retriever
const retriever = vectorStore.asRetriever({
    k: 2, // Number of documents to return
});

const retrieverTool = createRetrieverTool(retriever, {
    name: "lcel_search",
    description: "Use this tool for informations about Langchain Expression Language LCEL."
});

const searchTool = new TavilySearchResults();
const tools = [searchTool, retrieverTool];

const agent = await createToolCallingAgent({
    llm: model,
    tools,
    prompt
})

const agentExecuter = new AgentExecutor({
    agent,
    tools,
    verbose: false
})

const chatHistory = [];

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const askQuestion = () => {
    rl.question("User: ", async (input) => {
        if (input.toLowerCase() === "exit") {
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

