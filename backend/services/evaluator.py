import json
import time
from langchain_ollama import OllamaLLM
from langchain.prompts import PromptTemplate
from langchain_core.output_parsers import StrOutputParser

from config import OLLAMA_BASE_URL, LLM_MODEL

EVALUATION_PROMPT = PromptTemplate.from_template("""
You are an expert technical interviewer evaluating a candidate's answer.

Question asked:
{question}

Candidate's answer:
{answer}

Evaluate the answer using this rubric. Score each criterion from 1 to 5:
- Relevance (1-5): Did the answer directly address the question?
- Depth (1-5): Was there sufficient detail, reasoning, or technical knowledge?
- Clarity (1-5): Was the answer well structured and easy to follow?
- Examples (1-5): Did the candidate use a concrete, specific example?

Also write one sentence of actionable feedback for each criterion.

You MUST respond with ONLY a JSON object. No explanation before or after.
No markdown. No code fences. Raw JSON only, in exactly this format:
{{"relevance": {{"score": 4, "feedback": "..."}}, "depth": {{"score": 3, "feedback": "..."}}, "clarity": {{"score": 5, "feedback": "..."}}, "examples": {{"score": 4, "feedback": "..."}}, "total": 16, "summary": "..."}}
""")


def _build_chain():
    llm = OllamaLLM(
        base_url=OLLAMA_BASE_URL,
        model=LLM_MODEL,
        temperature=0.3,
    )
    return EVALUATION_PROMPT | llm | StrOutputParser()


def _parse_response(raw: str) -> dict:
    cleaned = raw.strip()

    # Strip markdown fences if present
    if cleaned.startswith("```"):
        lines = cleaned.split("\n")
        lines = [l for l in lines if not l.strip().startswith("```")]
        cleaned = "\n".join(lines).strip()

    # Find the JSON object even if there's text around it
    start = cleaned.find("{")
    end   = cleaned.rfind("}") + 1
    if start == -1 or end == 0:
        raise ValueError("No JSON object found in response.")

    json_str = cleaned[start:end]
    result   = json.loads(json_str)

    # Recompute total from individual scores
    criteria = ["relevance", "depth", "clarity", "examples"]
    result["total"] = sum(result[c]["score"] for c in criteria if c in result)

    return result


def evaluate_answer(question: str, answer: str, max_retries: int = 3) -> dict:
    """
    Evaluate a single answer against the rubric.
    Retries up to max_retries times if the LLM returns unparseable output.
    """
    chain = _build_chain()
    last_error = None

    for attempt in range(max_retries):
        try:
            raw    = chain.invoke({"question": question, "answer": answer})
            result = _parse_response(raw)
            return result
        except (ValueError, json.JSONDecodeError, KeyError) as e:
            last_error = e
            if attempt < max_retries - 1:
                time.sleep(1)  # brief pause before retry
            continue

    raise ValueError(f"Evaluation failed after {max_retries} attempts: {last_error}")