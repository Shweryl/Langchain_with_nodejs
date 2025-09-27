// import { ChatOpenAI } from "@langchain/openai";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import * as dotenv from "dotenv";
dotenv.config();

const model = new ChatGoogleGenerativeAI({
    temperature: 0,
    model: "gemini-1.5-flash",
    apiKey: process.env.GOOGLE_API_KEY,
    verbose: false, //for debugging
});

const response = await model.invoke("Hello, how are you?");

// Comment-  Model produce streaming data chunk by chunk
// const response = await model.stream("Write a detailed short story about a brave knight named Sir Reginald who must cross a treacherous, enchanted forest to rescue a captured princess. Describe the challenges he faces along the way.");

//Comment - Loop those chunks
// for await (const chuck of response) {
//     console.log(chuck?.content);
// }
console.log(response);