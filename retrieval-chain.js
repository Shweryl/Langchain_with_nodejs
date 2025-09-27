import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import * as dotenv from 'dotenv';
import { ChatPromptTemplate } from "@langchain/core/prompts"; 
// import {Document}from "@landchain/core/documents";
import { Document } from "langchain/document";
import { createStuffDocumentsChain } from "langchain/chains/combine_documents";
import { PlaywrightWebBaseLoader } from "@langchain/community/document_loaders/web/playwright";
import {RecursiveCharacterTextSplitter} from 'langchain/text_splitter'
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { MemoryVectorStore } from "langchain/vectorstores/memory";
import { createRetrievalChain } from "langchain/chains/retrieval";

dotenv.config();

const model = new ChatGoogleGenerativeAI({
    temperature: 0.7,
    model: "gemini-1.5-flash",
    apiKey: process.env.GOOGLE_API_KEY,
    verbose: false
})

const prompt = ChatPromptTemplate.fromTemplate(
    `Answer the user's question Context : {context} Question : {input} `
);

const loader = new PlaywrightWebBaseLoader("https://python.langchain.com/docs/concepts/lcel/");
const docs = await loader.load(); // Too much Data to process

//split the docs in chunks
const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 1000,
    chunkOverlap: 20,
})

//Result multiple chunks of docs

const splitDocs = await splitter.splitDocuments(docs);
// console.log(splitDocs);


//Failed due to not enough quota
const embeddings = new GoogleGenerativeAIEmbeddings();

//It is so heavy to process cuz it demand too much memoery to run
const vectorStore = await MemoryVectorStore.fromDocuments(splitDocs, embeddings);

const retriever = vectorStore.asRetriever({
    k: 2, // the amount of docs to return
});



//create chain
const chain = await createStuffDocumentsChain({
    llm : model,
    prompt
})

const retrievalChain = await createRetrievalChain({
    combineDocsChain : chain,
    retriever
})


//invoke chain
const response = await retrievalChain.invoke({
    input : "What is LCEL?",
    // context : docs -> Retrieval Chain automatically do include context
})

console.log(response);



// const DocumentA = new Document({
//     pageContent: "The LangChain Expression Language (LCEL) takes a declarative approach to building new Runnables from existing Runnables."
// });

// const chain = prompt.pipe(model);