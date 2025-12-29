/**
 * SIMULATED RAG SYSTEM (Client-Side)
 * 
 * This mimics a Retrieval-Augmented Generation system.
 * 1. KNOWLEDGE_BASE: Acts as the Vector Database (Corpus).
 * 2. retrieve(): Simulated Semantic Search (using weighted keyword matching).
 * 3. generate(): Simulates LLM generation by combining template + context.
 */

const KNOWLEDGE_BASE = [
    {
        id: "pol-001",
        category: "Policy",
        content: "Visiting hours are from 10:00 AM to 8:00 PM daily. ICU visiting hours are restricted to 12:00 PM - 2:00 PM and 6:00 PM - 8:00 PM. Maximum 2 visitors per patient.",
        keywords: ["visit", "visiting", "hours", "time", "family", "guest", "icu"]
    },
    {
        id: "pol-002",
        category: "Safety",
        content: "SmartMasks are required in all clinical zones. The hospital uses HEPA-14 filtration systems. Hand sanitization stations are located every 10 meters.",
        keywords: ["mask", "safety", "covid", "virus", "sanitizer", "clean", "hygiene"]
    },
    {
        id: "dep-001",
        category: "Departments",
        content: "Cardiology is located on Floor 3, Wing A. Dr. Sarah Chen is the Head of Cardiology. Services include ECG, Echo, and Stenting.",
        keywords: ["heart", "cardio", "cardiology", "chest", "pain", "floor", "where"]
    },
    {
        id: "dep-002",
        category: "Departments",
        content: "Neurology is on Floor 4, Wing B. Specialized in stroke response and epilepsy management.",
        keywords: ["brain", "neuro", "neurology", "headache", "stroke", "nerves"]
    },
    {
        id: "sym-001",
        category: "Health Guide",
        content: "Common flu symptoms include fever over 38°C, dry cough, fatigue, and body aches. Recommended action: Rest, hydration, and paracetamol. Seek help if breathing is difficult.",
        keywords: ["flu", "cold", "cough", "fever", "sick", "temperature"]
    },
    {
        id: "bill-001",
        category: "Billing",
        content: "We accept all major insurance providers including BlueCross, Aetna, and Medicare. Co-pays are due at the time of check-in.",
        keywords: ["cost", "bill", "price", "insurance", "pay", "money"]
    }
];

class RAGService {
    constructor() {
        this.kb = KNOWLEDGE_BASE;
    }

    /**
     * Simulates retrieval by finding the best matching chunk based on keyword overlap.
     * In a real system, this would use vector embeddings and cosine similarity.
     */
    retrieve(query) {
        const terms = query.toLowerCase().split(' ');

        // Score each chunk
        const scoredChunks = this.kb.map(chunk => {
            let score = 0;
            terms.forEach(term => {
                if (term.length < 3) return; // Skip small words
                if (chunk.keywords.some(k => k.includes(term) || term.includes(k))) {
                    score += 1;
                }
                if (chunk.content.toLowerCase().includes(term)) {
                    score += 0.5;
                }
            });
            return { chunk, score };
        });

        // Sort by score desc
        scoredChunks.sort((a, b) => b.score - a.score);

        // Return top match if score > 0, else null
        return scoredChunks[0]?.score > 0 ? scoredChunks[0].chunk : null;
    }

    /**
     * Simulates Generation (LLM)
     */
    async query(userQuery) {
        // Simulate network latency for realism
        await new Promise(r => setTimeout(r, 800));

        const context = this.retrieve(userQuery);

        if (!context) {
            return {
                answer: "I'm searching my medical knowledge base, but I couldn't find specific information matching your query. Please contact the front desk for urgent matters.",
                context: null
            };
        }

        // Construct a "Generated" answer using the context
        // In a real LLM, this would be a prompt: "Answer using this context: ..."
        const response = {
            answer: `Based on our ${context.category} records: ${context.content}`,
            context: `Source: [${context.category}] Ref ID: ${context.id}`
        };

        return response;
    }
}

// Export global instance
window.ragSystem = new RAGService();
