from core.llm import get_llm
from core.config import settings
from vectorstore.faiss_store import get_vectorstore
import re

# Keywords that trigger deep thinking / elaboration mode
ELABORATION_TRIGGERS = [
    "explain", "elaborate", "why", "how does", "in detail",
    "walk me through", "break down", "deep dive", "analyze",
    "analyse", "reasoning", "understand", "clarify", "expand",
    "what is the reason", "step by step", "describe in detail"
]


def needs_thinking(query: str) -> bool:
    """
    Returns True if the query asks for explanation or elaboration.
    Simple keyword match — fast and predictable.
    """
    q = query.lower()
    return any(trigger in q for trigger in ELABORATION_TRIGGERS)


def answer_query(query: str) -> dict:
    """
    Main RAG pipeline:
    1. Detect if thinking mode is needed
    2. Retrieve relevant chunks from knowledge base
    3. Build grounded prompt
    4. Call LLM (with or without thinking)
    5. Strip <think> blocks from output
    6. Return structured response
    """

    llm = get_llm()

    # Try to get vectorstore
    try:
        vectorstore = get_vectorstore()
        retriever = vectorstore.as_retriever(
            search_kwargs={"k": settings.TOP_K}
        )
    except ValueError:
        return {
            "answer": "No knowledge base available. Please upload a PDF or YouTube video first.",
            "sources": []
        }

    # 1️⃣ Retrieve
    docs = retriever.invoke(query)

    if not docs:
        return {
            "answer": "No relevant information was found in your knowledge base for this question.",
            "sources": []
        }

    # 2️⃣ Build context
    context_blocks = []
    sources = []

    for i, doc in enumerate(docs):
        source = doc.metadata.get("source", "Unknown")
        sources.append(source)
        block = f"Source {i+1} [{source}]:\n{doc.page_content}"
        context_blocks.append(block)

    context = "\n\n---\n\n".join(context_blocks)

    # 3️⃣ Decide thinking mode
    thinking = needs_thinking(query)
    think_prefix = "" if thinking else "/no_think\n"

    # 4️⃣ Build prompt
    prompt = f"""{think_prefix}You are a precise document assistant. Your only knowledge source is the context below.

STRICT RULES:
- Answer using ONLY the provided context. Do not use outside knowledge.
- If the answer is not present in the context, respond with exactly:
  "This is not covered in your uploaded documents."
- Do not guess, infer beyond what is written, or make things up.
- Be concise unless the user explicitly asks for elaboration or explanation.
- Quote or reference the source when useful.

--- CONTEXT START ---
{context}
--- CONTEXT END ---

Question: {query}

Answer:"""

    # 5️⃣ Call LLM
    response = llm.invoke(prompt)
    answer_text = response.content.strip()

    # 6️⃣ Strip <think>...</think> blocks from output if present
    answer_text = re.sub(r"<think>.*?</think>", "", answer_text, flags=re.DOTALL).strip()

    return {
        "answer": answer_text,
        "sources": list(set(sources))
    }