
import time

from langchain_ollama import ChatOllama
from langchain_core.prompts import ChatPromptTemplate
from pydantic import BaseModel, Field


# --------------------------------------------------
# 1. Expected AI response structure
# --------------------------------------------------

class ResumeAnalysis(BaseModel):

    overall_score: int = Field(
        ge=0,
        le=100,
        description="Resume quality score between 0 and 100."
    )

    summary: str = Field(
        description="A concise summary of the candidate's resume."
    )

    technical_skills: list[str] = Field(
        description="Technical skills explicitly supported by the resume."
    )

    soft_skills: list[str] = Field(
        description="Soft skills supported by the resume."
    )

    strengths: list[str] = Field(
        description="The strongest aspects of the resume."
    )

    weaknesses: list[str] = Field(
        description="Areas where the resume needs improvement."
    )

    recommendations: list[str] = Field(
        description="Specific and actionable recommendations."
    )


# --------------------------------------------------
# 2. Local Ollama configuration
# --------------------------------------------------

llm = ChatOllama(
    model="qwen3.5:4b",
    temperature=0,
    base_url="http://localhost:11434",

    # Preserve sufficient context for complete resumes.
    num_ctx=8192,

    # Reduce unnecessary response generation.
    num_predict=700,

    # Keep the model loaded between requests.
    keep_alive="10m",
)

structured_llm = llm.with_structured_output(ResumeAnalysis)


# --------------------------------------------------
# 3. Optimized resume analysis prompt
# --------------------------------------------------

prompt = ChatPromptTemplate.from_messages([
    (
        "system",
        """
You are CareerGo, a professional resume evaluator.

Analyze the supplied resume accurately and objectively.

RULES:
1. Use only information supported by the resume.
2. Never invent skills, achievements, qualifications or experience.
3. Separate technical skills from soft skills.
4. Evaluate clarity, relevance, completeness and presentation.
5. Give an overall score from 0 to 100.
6. Keep the summary within 3 sentences.
7. Keep list items concise and meaningful.
8. Return empty lists when information is unavailable.
9. Do not provide explanations outside the required structure.

OUTPUT REQUIREMENTS:

- overall_score: integer from 0 to 100
- summary: concise paragraph
- technical_skills: maximum 12 relevant skills
- soft_skills: maximum 8 supported skills
- strengths: maximum 4 specific strengths
- weaknesses: maximum 4 specific weaknesses
- recommendations: maximum 4 actionable improvements

Return all seven fields. Do not omit any field.
        """
    ),
    (
        "human",
        """
Evaluate this resume:

{resume_text}
        """
    )
])


# --------------------------------------------------
# 4. Reusable analysis chain
# --------------------------------------------------

analysis_chain = prompt | structured_llm


# --------------------------------------------------
# 5. Main analysis function
# --------------------------------------------------

def analyze_resume(resume_text: str) -> dict:

    if not resume_text or not resume_text.strip():
        raise ValueError("Resume text cannot be empty.")

    start_time = time.perf_counter()

    result = analysis_chain.invoke({
        "resume_text": resume_text.strip()
    })

    if not isinstance(result, ResumeAnalysis):
        result = ResumeAnalysis.model_validate(result)

    elapsed_time = time.perf_counter() - start_time

    print(
        f"Resume analysis completed in {elapsed_time:.2f} seconds."
    )

    return result.model_dump()
