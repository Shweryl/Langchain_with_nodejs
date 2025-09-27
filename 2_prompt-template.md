
*** We need to guide model to understand the context and generate more-relavant output.
*** In this case, prompt template came in handy to structure input for model.

Three ways to strcture input
# PromptTemplate vs ChatPromptTemplate vs MessagePlaceholder


################################################################################################################

# PromptTemplatte - String PromptTemplates

import { PromptTemplate } from "@langchain/core/prompts";

const prompt = PromptTemplate.fromTemplate('You are comedian and tell me a joke based on the following word {topic}')

#################################################################################################################

# ChatPromptTemplate - Structures prompts for chat models using user roles like system, human, assistant

import { ChatPromptTemplate } from "@langchain/core/prompts";

const prompt = const prompt = ChatPromptTemplate.fromMessages([
    ["system", "You are comedian and tell me a joke based on the following word {topic}"],
    ["human", "{topic}"])


#################################################################################################################

# MessagePlaceholder - Store a list of messages, used for context messages

import { ChatPromptTemplate, MessagesPlaceholder } from "@langchain/core/prompts";

const prompt = ChatPromptTemplate.fromMessages([
    ("system", "You are a helpful assistant callded Max."),
    new MessagesPlaceholder("chat_history"), // store context messages
    ("human", "{input}"),
    new MessagesPlaceholder("agent_scratchpad"),
]);