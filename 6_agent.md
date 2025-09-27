* Problem -> LLM does not know how to search the web, use APIs, or call external tools unless we explicitly connect them.
    The LLM may hallucinate because it doesn’t have live access to the internet.

* Solution -> Agents let the LLM decide when to call external tools and use the results in its answer.

# Prompt setup

const prompt = ChatPromptTemplate.fromMessages([
    ("system", "You are a helpful assistant callded Max."),
    new MessagesPlaceholder("chat_history"),
    ("human", "{input}"),
    new MessagesPlaceholder("agent_scratchpad"), // built-in placeholder in LangChain’s agent system
]);

# Define Tools

const searchTool = new TavilySearchResults();
const tools = [searchTool];

# Create the Agent

const agent = await createToolCallingAgent({
    llm: model,
    tools,
    prompt
})

# Create the Executor

const agentExecuter = new AgentExecutor({
  agent,
  tools
})

* It takes the user input → passes it into the agent → agent may call a tool → results get combined → final response returned.

# The readline interface is designed for command-line interaction.
>> import readline from "readline";

# Must run vpn to connect LLM