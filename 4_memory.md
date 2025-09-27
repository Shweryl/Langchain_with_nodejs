** Problem - LLMs (like Gemini, GPT, etc.) are stateless — they don’t remember past conversations.
** Solution - We use memory in LangChain to save conversation history somewhere (in RAM, Redis, database, etc.) so that when we send a new prompt, the old messages are also included.



** In this tutorial, we use third-party storage UpstashRedis storage as memory to store messages.

** Visit this https://upstash.com/ to get Upstash rest url and token 

** Modify .env file like
    UPSTASH_REDIS_REST_URL="your_rest_url"
    UPSTASH_REDIS_REST_TOKEN="your_rest_token"


# Setting up Redis memory
const upstashChatHistory = new UpstashRedisChatMessageHistory({
    sessionId: "chat1",
    config: {
        url: process.env.UPSTASH_REDIS_REST_URL,
        token: process.env.UPSTASH_REDIS_REST_TOKEN,
    }
});
>> This stores the chat history in Upstash Redis under a session ID (chat1).



# Connecting Memory
const memory = new BufferMemory({
    memoryKey: "history",
    chatHistory: upstashChatHistory,
})

>> memoryKey: "history" → Tells LangChain to inject history into {history} in the prompt.
>> chatHistory: upstashChatHistory → Uses Redis to persist conversations.


# Using ConversationChain
* To link "memory", we can not use modern chain like pipe method because it is just simple linear chain.
* To connect model with memory, we can use 

const chain = new ConversationChain({
    llm: model,
    prompt,
    memory,
});

>> chain -> model + prompt + memory