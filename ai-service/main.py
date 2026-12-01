
from io import BytesIO

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.concurrency import run_in_threadpool
from pydantic import BaseModel, Field
from pypdf import PdfReader
from services.job_matcher import match_job

from services.resume_analyzer import analyze_resume


# --------------------------------------------------
# 1. FastAPI Application
# --------------------------------------------------

app = FastAPI(
    title="CareerGo AI Service",
    description="AI-powered career readiness and resume analysis service",
    version="1.0.0",
)


# --------------------------------------------------
# 2. Configuration
# --------------------------------------------------

MAX_FILE_SIZE = 5 * 1024 * 1024  # 5 MB
MAX_TEXT_LENGTH = 20000


# --------------------------------------------------
# 3. Request Model
# --------------------------------------------------

class ResumeAnalysisRequest(BaseModel):
    resume_text: str = Field(
        min_length=1,
        max_length=MAX_TEXT_LENGTH
    )



class JobMatchRequest(BaseModel):

    resume_text: str = Field(
        min_length=1,
        max_length=MAX_TEXT_LENGTH
    )

    job_description: str = Field(
        min_length=50,
        max_length=10000
    )


# --------------------------------------------------
# 4. Health Check
# --------------------------------------------------

@app.get("/health")
async def health_check():
    return {
        "success": True,
        "message": "CareerGo AI service is running.",
    }


# --------------------------------------------------
# 5. Resume PDF Extraction
# --------------------------------------------------

@app.post("/extract-resume")
async def extract_resume(resume: UploadFile = File(...)):

    if not resume.filename or not resume.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are allowed.",
        )

    try:
        file_bytes = await resume.read(MAX_FILE_SIZE + 1)

        if not file_bytes:
            raise HTTPException(
                status_code=400,
                detail="The uploaded file is empty.",
            )

        if len(file_bytes) > MAX_FILE_SIZE:
            raise HTTPException(
                status_code=413,
                detail="File size cannot exceed 5 MB.",
            )

        if not file_bytes.startswith(b"%PDF-"):
            raise HTTPException(
                status_code=400,
                detail="Invalid PDF file.",
            )

        pdf = PdfReader(BytesIO(file_bytes))

        if pdf.is_encrypted:
            raise HTTPException(
                status_code=400,
                detail="Password-protected PDFs are not supported yet.",
            )

        extracted_pages = []

        for page_number, page in enumerate(pdf.pages, start=1):

            page_text = page.extract_text() or ""

            extracted_pages.append({
                "page": page_number,
                "text": page_text.strip(),
            })

        full_text = "\n\n".join(
            page["text"] for page in extracted_pages
        )

        if not full_text.strip():
            raise HTTPException(
                status_code=422,
                detail="No readable text found. This PDF may contain scanned images.",
            )

        return {
            "success": True,
            "message": "Resume text extracted successfully.",
            "file_name": resume.filename,
            "page_count": len(pdf.pages),
            "character_count": len(full_text),
            "extracted_text": full_text,
            "pages": extracted_pages,
        }

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=422,
            detail=f"Unable to process PDF: {str(error)}",
        ) from error

    finally:
        await resume.close()


# --------------------------------------------------
# 6. AI Resume Analysis
# --------------------------------------------------

@app.post("/analyze-resume")
async def analyze_resume_endpoint(request: ResumeAnalysisRequest):

    resume_text = request.resume_text.strip()

    if not resume_text:
        raise HTTPException(
            status_code=400,
            detail="Resume text cannot be empty.",
        )

    try:
        result = await run_in_threadpool(
            analyze_resume,
            resume_text
        )

        return {
            "success": True,
            "message": "Resume analyzed successfully.",
            "analysis": result,
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Resume analysis failed: {str(error)}",
        ) from error


# --------------------------------------------------
# 7. AI Job Matching
# --------------------------------------------------

@app.post("/match-job")
async def match_job_endpoint(request: JobMatchRequest):

    resume_text = request.resume_text.strip()
    job_description = request.job_description.strip()

    if not resume_text:
        raise HTTPException(
            status_code=400,
            detail="Resume text cannot be empty."
        )

    if not job_description:
        raise HTTPException(
            status_code=400,
            detail="Job description cannot be empty."
        )

    try:
        result = await run_in_threadpool(
            match_job,
            resume_text,
            job_description
        )

        return {
            "success": True,
            "message": "Job matching completed successfully.",
            "match": result,
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Job matching failed: {str(error)}"
        ) from error
