import { RagResponse } from '../types';
// In a real Domo environment, this would be: import domo from 'ryuu.js';
// For this preview, we import the local mock:
import domo from '../lib/ryuu.js';

const RAG_FUNCTION_ALIAS = 'rag';
const GENERATION_ENDPOINT = '/domo/ai/v1/text/generation';

/**
 * Performs retrieval of context based on the user query.
 */
export const performRagSearch = async (query: string, fileSet: string, topk: number = 3): Promise<string[]> => {
  try {
    const inputParameters = {
      query,
      fileSet,
      topk
    };

    console.log('Invoking RAG:', inputParameters);
    
    // Call the Code Engine package using the imported domo client
    const data: any = await domo.post(`/domo/codeengine/v2/packages/${RAG_FUNCTION_ALIAS}`, inputParameters);
    
    console.log('RAG Raw Response:', data);

    // Parse the response to extract text chunks. 
    let contextChunks: string[] = [];

    if (Array.isArray(data)) {
        // If it's a direct array
        contextChunks = data.map(item => (typeof item === 'string' ? item : JSON.stringify(item)));
    } else if (data && Array.isArray(data.results)) {
        // If it has a results property
        contextChunks = data.results.map((r: any) => r.text || r.content || JSON.stringify(r));
    } else if (typeof data === 'string') {
        contextChunks = [data];
    } else {
        contextChunks = [JSON.stringify(data)];
    }

    return contextChunks;

  } catch (error) {
    console.error('Error performing RAG search:', error);
    // Return empty context to allow graceful degradation
    return []; 
  }
};

/**
 * Generates text using the Domo AI endpoint.
 */
export const generateAiResponse = async (prompt: string): Promise<string> => {
  try {
    console.log('Invoking AI Generation');
    const response = await domo.post(GENERATION_ENDPOINT, { input: prompt });
    console.log('AI Raw Response:', response);

    // Handle different response shapes from Domo AI proxy
    if (typeof response === 'string') return response;
    if (response && response.output) return response.output;
    if (response && response.choices && response.choices.length > 0) return response.choices[0].message.content;
    
    return "I received a response, but couldn't parse the text.";

  } catch (error) {
    console.error('Error generating AI response:', error);
    return "I'm sorry, I encountered an error while processing your request.";
  }
};