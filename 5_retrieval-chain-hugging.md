
** Problem - LLMs (like Gemini) do not know about external knowledge (e.g., website docs, PDFs, your own data).
** Solution - We use Retrieval-Augmented Generation (RAG) with LangChain.

# Load documents → Fetch website content (Playwright loader)

*** npm install @langchain/community playwright
*** npx playwright install

import { PlaywrightWebBaseLoader } from "@langchain/community/document_loaders/web/playwright";

const loader = new PlaywrightWebBaseLoader("https://python.langchain.com/docs/concepts/lcel/");
const docs = await loader.load();

# Split documents → Break text into smaller chunks (TextSplitter).

import { RecursiveCharacterTextSplitter } from 'langchain/text_splitter';

const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 3000,
    chunkOverlap: 50,
});
const splitDocs = await splitter.splitDocuments(docs);

# Embed chunks → Convert text into vectors (For embedding -  we generate HuggingFace embeddings model locally).
* To set up embeddings model, 
git clone --depth 1 https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2 ./models/all-MiniLM-L6-v2
>> this make a folder called "models" in project directory <-

* Instantiate Embeddings Model
const embeddings = new HuggingFaceTransformersEmbeddings({
    model: "./models/all-MiniLM-L6-v2", // indicate just installed embedding model <-
}); 

# Store in a vector database → Save embeddings in Chroma.

* Run chroma db in locally "docker run -p 8000:8000 -v chroma_data:/data chromadb/chroma"

*** npm install @langchain/community chromadb

import { Chroma } from "@langchain/community/vectorstores/chroma";

const vectorStore = await Chroma.fromDocuments(
    splitDocs, 
    embeddings, 
    {
        numDimensions: 384, // The number for dimension that vector will be stored
    }
);

# Retrieve relevant chunks → Find the top k most relevant pieces of text.

const retriever = vectorStore.asRetriever({
    k: 2, // Number of documents to return
});

# Pass context to LLM

const combineDocsChain = await createStuffDocumentsChain({ // Focuses on combining retrieved docs with a prompt
    llm: model,
    prompt
});

const retrievalChain = await createRetrievalChain({ // End-to-end RAG chain (retrieval + doc-combining + LLM)
    combineDocsChain,
    retriever
});



