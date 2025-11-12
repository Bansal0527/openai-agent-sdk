// input and output guadrails

import {Agent, run} from '@openai/agents'
import {z} from 'zod'
const mathInputAgent = new Agent({
    name : 'Math query checker',
    instructions : 'You are an input guardrail agent in checking if the user query is related to math or not',
    outputType : z.object({
        isValidMathsQuestion : z.boolean().describe('if the question is a maths question')
    })
})
const mathGuardrail = {
    name : ' Math homework Guadrail',
    execute : async ({input}) => {
        console.log('Math Guardrail executed on input:', input);
        const result = await run(mathInputAgent, input);
        return {
            tripwireTriggered : !result.finalOutput.isValidMathsQuestion, // this value decides if we havr top trigger
        }
    }
}


const mathsAgent = new Agent({
    name : 'maths-agent',
    instructions : 'You are an expert in solving mathematical problems',
    inputGuardrails : [mathGuardrail],

})

async function main(query ='') {
    const result = await mathsAgent.run(query);
    console.log(result.finalOutput);
}

main('What is the square root of 256?');
