
import {z} from 'zod'
import { Agent,  tool, run} from '@openai/agents'
import fs from 'node:fs/promises';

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

// 
const receptionAgent = new Agent ({
    name: 'reception-agent',
    instructions : 'You are the customer facing agent expert in understanding what customer needs and then route them or handoff them to the right agent',
    handoffDescription : `You have two agents available: 
    1. sales-agent : Expert sales agent for an internet broadband company
    2. refund-agent : Expert in issuing refunds to the customer`,
    handoffs : [salesAgent, refundAgent],
})

async function main() {
    const result = await run(receptionAgent, 'Hi I want to get a refund for my last month bill as I was overcharged')

    console.log(result.finalOutput);
    console.log(result.history);
}