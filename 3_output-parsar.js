import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { StringOutputParser, CommaSeparatedListOutputParser } from "@langchain/core/output_parsers";
import { StructuredOutputParser } from "langchain/output_parsers";

import * as dotenv from "dotenv";
dotenv.config();

const model = new ChatGoogleGenerativeAI({
    temperature: 0.7,
    model: "gemini-1.5-flash",
    apiKey: process.env.GOOGLE_API_KEY,
    verbose: false,
});


async function callStringParser() {
    const prompt = ChatPromptTemplate.fromMessages([
        ["system", "Generate a joke based on the word provided by user."],
        ["human", "{input}"]
    ]);

    const parsar = new StringOutputParser();

    const chain = prompt.pipe(model).pipe(parsar);

    return await chain.invoke({ input: "dog" });
}


async function callCommaSeparatedOutput(){
    const prompt = ChatPromptTemplate.fromTemplate('Provide 5 synonyms, separated by commas, for the following word {input}');
    const parsar = new CommaSeparatedListOutputParser();
    const chain = prompt.pipe(model).pipe(parsar);
    return await chain.invoke({input: 'happy'});

}

async function callStructureOutput(){
    const prompt = ChatPromptTemplate.fromTemplate(
        'Extract information from following phase. Formatting instructions : {format_instructions}. Phase: {phase}'
    );

    const parsar = StructuredOutputParser.fromNamesAndDescriptions({
        name : 'the name of the person',
        age : 'the age of the person'
    });

    const format_instructions = parsar.getFormatInstructions();

    const chain = prompt.pipe(model).pipe(parsar);

    return await chain.invoke({
        format_instructions,
        phase : "My name is shwe zin and I am 23 years old."
    })
}

// const response = await callStringParser();
//const response = await callCommaSeparatedOutput();
const response = await callStructureOutput();

console.log(response);