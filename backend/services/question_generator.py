"""
question_generator.py
─────────────────────
Uses LangChain LCEL to generate interview questions from
resume + JD context retrieved from ChromaDB.

Flow:
  1. Retrieve top chunks from resume collection
  2. Retrieve top chunks from JD collection
  3. Combine into a single prompt
  4. Send to Llama 3.2 via Ollama
  5. Parse response into a clean list of 5 questions
"""

import json
from langchain_ollama import OllamaLLM
from langchain.prompts import PromptTemplate
from langchain_core.output_parsers import StrOutputParser

from config import OLLAMA_BASE_URL, LLM_MODEL, RESUME_COLLECTION, JD_COLLECTION
from services.embedder import retrieve


# ── Prompt ────────────────────────────────────────────────────────────────────

QUESTION_PROMPT = PromptTemplate.from_template("""
You are an expert technical interviewer preparing questions for a candidate.

Here is relevant content from the candidate's resume:
{resume_context}

Here is relevant content from the job description:
{jd_context}

Generate exactly 5 interview questions that:
- Are specific to the candidate's background and the job requirements
- Mix technical and behavioural questions
- Are clear and concise

Respond ONLY with a JSON array of 5 strings. No explanation, no preamble.
Example format:
["Question 1?", "Question 2?", "Question 3?", "Question 4?", "Question 5?"]
""")


# ── Chain ─────────────────────────────────────────────────────────────────────

def _build_chain():
    llm = OllamaLLM(
        base_url=OLLAMA_BASE_URL,
        model=LLM_MODEL,
        temperature=0.7,
    )
    return QUESTION_PROMPT | llm | StrOutputParser()


# ── Public API ────────────────────────────────────────────────────────────────

def generate_questions(session_id: str) -> list[str]:
    """
    Retrieve context from ChromaDB and generate 5 interview questions.

    Args:
        session_id: the session whose resume + JD chunks to retrieve

    Returns:
        List of 5 question strings

    Raises:
        ValueError: if the LLM response can't be parsed as a JSON array
    """
    # Retrieve relevant chunks from both collections
    resume_chunks = retrieve(
        query="skills experience projects education",
        collection_name=RESUME_COLLECTION,
        session_id=session_id,
        top_k=5,
    )
    jd_chunks = retrieve(
        query="requirements responsibilities qualifications",
        collection_name=JD_COLLECTION,
        session_id=session_id,
        top_k=5,
    )

    resume_context = "\n\n".join(resume_chunks) if resume_chunks else "No resume context found."
    jd_context     = "\n\n".join(jd_chunks)     if jd_chunks     else "No JD context found."

    chain = _build_chain()
    raw   = chain.invoke({
        "resume_context": resume_context,
        "jd_context":     jd_context,
    })

    # Parse the JSON array from the LLM response
    # Strip any accidental markdown code fences
    cleaned = raw.strip().strip("```json").strip("```").strip()

    try:
        questions = json.loads(cleaned)
        if not isinstance(questions, list) or len(questions) == 0:
            raise ValueError("LLM did not return a list.")
        return questions[:5]  # enforce max 5
    except json.JSONDecodeError:
        raise ValueError(f"Could not parse LLM response as JSON:\n{raw}")