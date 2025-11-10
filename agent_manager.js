import {Agent, run,   Runner,
    setTracingDisabled,
    tool,
    setDefaultOpenAIClient,
    setOpenAIAPI} from '@openai/agents'
import {z} from 'zod'
import OpenAI from "openai";
import 'dotenv/config'
import fs from 'node:fs/promises';
import { ref } from 'node:process';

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



const fetchAvailablePlans = tool({
    name : 'fetch_available_plans',
    description : 'Fetch the available internet broadband plans for a given location',
    parameters : z.object({}),
    model: process.env.MODEL_NAME,
    execute : async function () {
        return [
            {plan_id: 1, price: 399, speed: '30 Mbps'}, 
            {plan_id: 2, price: 599, speed: '100 Mbps'},
            {plan_id: 3, price: 899, speed: '200 Mbps'}
        ];
    }
})
const procesRefund = tool({
    name : 'process_refund',
    description : 'Process a refund for a customer',
    parameters : z.object({
        customerId : z.string().describe('id of the customer'),
        reason : z.string().describe('reason for the refund')
    }),
    execute : async function (params) {
       await  fs.appendFile('./refunds.txt', `Refund  for customer having id ${params.customerId} and reason ${params.reason}\n`);
       return {refundIssue : true};
    }


})


const refundAgent = new Agent({
    name : 'refund-agent',
    instructions : 'You are an expert in issuing refunds to the customer ',
    tools : [procesRefund], // Add relevant refund tools here
    model : 'gpt-4o',
})

const salesAgent = new Agent({
    name : 'sales-agent',
    instructions : 'You are an expert sales agent for an internet broadband company . Talk to the user  and help them with what they need ',
    model : 'gpt-4o',
    tools : [fetchAvailablePlans, refundAgent.asTool({
        name: 'refund_expert',
        toolDescription : 'Handles refund request and questions'
    })], // Add relevant sales tools here
})

async function runAgent(query='') {
    const response = await run(salesAgent, query);
    console.log(response.finalOutput);
}

runAgent("I want to know the available internet broadband plans")