import {Agent, run,   Runner,
    setTracingDisabled,
    tool,
    OpenAIProvider,
    setDefaultOpenAIClient,
    setOpenAIAPI,
    setDefaultOpenAIKey,} from '@openai/agents'
import OpenAI from "openai";
import 'dotenv/config'


  

  // Create a custom OpenAI client and provider
  const openaiClient = new OpenAI({
    apiKey: process.env.API_KEY,
    baseURL: process.env.BASE_URL,
  });
//   const modelProvider = new OpenAIProvider({
//     openAIClient: openaiClient,
//   });
// const runner = new Runner({ modelProvider });

  setDefaultOpenAIClient(openaiClient); // Pass the OpenAI client instance
  setOpenAIAPI("chat_completions");
  setTracingDisabled(true);


const helloAgent = new Agent({
    name: 'hello-agent',
    instructions : 'You are an agent that says hello world',
    model: process.env.MODEL_NAME,
})



run(helloAgent, "hello my name is Mayank")
.then((result) => {
    console.log(result.finalOutput)
})
