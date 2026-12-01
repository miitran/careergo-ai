
from services.resume_analyzer import analyze_resume

sample_resume = """
Himanshu Prajapati
Computer Science Engineering Student

Technical Skills:
C++, Python, HTML, CSS, JavaScript, React, Node.js, MongoDB.

Projects:
1. Insta Feed - A web application using Express and MongoDB.
2. CareerGo - An AI-powered career readiness platform.

Education:
B.Tech in Computer Science and Engineering.

Achievements:
Solved programming problems on LeetCode.
"""

try:
    result = analyze_resume(sample_resume)

    print("\n========== CAREERGO AI ANALYSIS ==========\n")

    for key, value in result.items():
        print(f"{key}: {value}")

except Exception as error:
    print("\nAI ANALYSIS FAILED")
    print(type(error).__name__, str(error))
