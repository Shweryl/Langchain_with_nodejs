# Lang Chain Setup

npm init -y

** For OpenAi model (not free)
npm install langchain @langchain/openai [paid only available]

** For Gemini AI (Free but with limit)
npm install langchain @langchain/google-genai

Fetch Api key here ->
Generate Api key here "https://aistudio.google.com/apikey"

** For enviroment keys
npm install dotenv


################################################################################################################

# Connecting LLM

const model = new ChatGoogleGenerativeAI({
    temperature: 0,
    model: "gemini-1.5-flash", // this working version
    apiKey: process.env.GOOGLE_API_KEY,
    verbose: true,
});

################################################################################################################


# Methods for interacting with LLM


mode.invoke()
model.batch()
model.stream()
model.streamLog()


#################################################################################################################




