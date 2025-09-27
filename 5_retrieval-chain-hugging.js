
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import * as dotenv from 'dotenv';
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { createStuffDocumentsChain } from "langchain/chains/combine_documents";
import { PlaywrightWebBaseLoader } from "@langchain/community/document_loaders/web/playwright";
import { RecursiveCharacterTextSplitter } from 'langchain/text_splitter';
import { HuggingFaceTransformersEmbeddings } from "@langchain/community/embeddings/huggingface_transformers";
import { createRetrievalChain } from "langchain/chains/retrieval";
import { Chroma } from "@langchain/community/vectorstores/chroma";

dotenv.config();

const model = new ChatGoogleGenerativeAI({
    temperature: 0.7,
    model: "gemini-1.5-flash",
    apiKey: process.env.GOOGLE_API_KEY,
    verbose: false
});

const prompt = ChatPromptTemplate.fromTemplate(
    `Answer the user's question Context : {context} Question : {input} `
);

// 2. Load and Split Documents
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

// 4. Create the Vector Store Directly
// The Chroma.fromDocuments method will create a collection on your local server.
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

// 6. Create and Invoke the Retrieval Chain
const combineDocsChain = await createStuffDocumentsChain({
    llm: model,
    prompt
});

const retrievalChain = await createRetrievalChain({
    combineDocsChain,
    retriever
});

const response = await retrievalChain.invoke({
    input: "What is LCEL?",
});

console.log(response);