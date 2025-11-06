import {Agent, run,   Runner,
    setTracingDisabled,
    tool,
    setDefaultOpenAIClient,
    setOpenAIAPI} from '@openai/agents'
import OpenAI from "openai";
import 'dotenv/config'
import axios from 'axios';
import {z} from 'zod'

const getWeather = tool({
    name: 'get_weather',
    description : 'return current weather of the city',
    parameters : z.object({
        city : z.string().describe('name of the city')
    }),
    execute: async function ({city}) {
        const URL = `https://wttr.in/${city.toLowerCase()}?formar=%C+%t`;
        const response = await axios.get(URL, {responseType : 'text'})
        return `The weather in ${city} is ${response.data}.`;
    }
})

  // Create a custom OpenAI client and provider
const openaiClient = new OpenAI({
    apiKey: process.env.API_KEY,
    baseURL: process.env.BASE_URL,
  });


  setDefaultOpenAIClient(openaiClient); // Pass the OpenAI client instance
  setOpenAIAPI("chat_completions");
  setTracingDisabled(true);


const weatherAgent = new Agent({
    name: 'weather-agent',
    instructions : 'You are an agent that helps user to tell the weather report',
    model: process.env.MODEL_NAME,
    tools: [getWeather],
})

async function main(query ='') {
    const result = await run(weatherAgent, query)
    console.log(result.finalOutput)
}


main('tell me weather of patiala today')
