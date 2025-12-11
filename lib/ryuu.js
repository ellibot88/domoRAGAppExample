// This is a mock implementation of the Ryuu.js library for local development/preview purposes.
// In a real Domo App build, this would be the actual 'ryuu.js' package.

const mockDomo = {
  post: async (url, body) => {
    console.group('🔌 [Ryuu.js Mock] POST Request');
    console.log('URL:', url);
    console.log('Body:', body);
    console.groupEnd();

    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 800));

    // 1. Mock RAG Endpoint
    if (url.includes('/domo/codeengine/v2/packages/')) {
      const query = body.query || "unknown";
      return {
        results: [
          { 
            text: `[Mock Document Source 1]\nRe: ${query}\n\nBased on the analyze of the 'finance-v1' dataset, Q3 revenue exceeded projections by 15% due to optimized cloud spending. The implementation of Project Alpha contributed significantly to this margin.` 
          },
          { 
            text: `[Mock Document Source 2]\nRelevant policy section 4.2: Employees are entitled to remote work options pending manager approval. This document was last updated in 2024.` 
          }
        ]
      };
    }

    // 2. Mock AI Text Generation Endpoint
    if (url.includes('/domo/ai/v1/text/generation')) {
      return {
        choices: [
          {
            message: {
              content: `This is a generated response from the Ryuu.js mock. \n\nI processed your prompt: "${body.input}". \n\nBased on the mock context, it seems you are asking about data or policies. The documents indicate positive trends in revenue and flexible remote work policies.`
            }
          }
        ]
      };
    }

    return { status: 'success', message: 'Mock request completed' };
  }
};

export default mockDomo;