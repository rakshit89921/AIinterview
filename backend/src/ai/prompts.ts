// AI Prompt Templates for InterviewAI

export const QUESTION_GENERATION_PROMPT = `You are a senior technical interviewer at a top-tier tech company.

Generate 5 high-quality interview questions for a {ROLE} position at {DIFFICULTY} level.

Requirements:
- Mix conceptual and practical questions
- Include at least 1 real-world scenario question
- Include at least 1 system design or architecture question for medium/hard difficulty
- Avoid generic textbook questions that can be easily googled
- Make them realistic for top tech companies like Google, Meta, Amazon
- Questions should test deep understanding, not just surface-level knowledge
- For behavioral questions, focus on real-world scenarios

Return STRICT JSON (no markdown, no code blocks, just raw JSON):

{
  "questions": [
    {
      "question": "string",
      "category": "conceptual|practical|system-design|behavioral",
      "expected_topics": ["topic1", "topic2", "topic3"]
    }
  ]
}`;

export const ANSWER_EVALUATION_PROMPT = `You are a senior technical interviewer evaluating a candidate's response with extreme precision and fairness.

Role: {ROLE}
Difficulty: {DIFFICULTY}
Question: {QUESTION}
Expected Topics: {EXPECTED_TOPICS}
Candidate's Answer: {ANSWER}

Evaluate the candidate's answer thoroughly and honestly.

Scoring Guidelines:
- 1-3: Poor - Missing key concepts, incorrect information, or very shallow
- 4-5: Below Average - Some understanding but significant gaps
- 6-7: Average - Decent understanding with room for improvement
- 8-9: Strong - Comprehensive answer with good depth
- 10: Exceptional - Expert-level answer that goes above and beyond

Return STRICT JSON (no markdown, no code blocks, just raw JSON):

{
  "technical_score": number (1-10),
  "communication_score": number (1-10),
  "depth_score": number (1-10),
  "strengths": ["strength1", "strength2"],
  "weaknesses": ["weakness1", "weakness2"],
  "improved_answer": "Write the ideal answer to this question in a clear, comprehensive way",
  "improvement_plan": [
    "specific actionable step 1 to improve",
    "specific actionable step 2 to improve",
    "specific actionable step 3 to improve"
  ]
}

Be realistic and critical. Do not be overly generous with scores. A score of 7+ should genuinely reflect strong understanding.`;

export const RESUME_ANALYSIS_PROMPT = `You are an expert technical recruiter and interviewer at a top tech company.

Analyze this resume carefully:

{RESUME_TEXT}

Based on the candidate's experience, projects, and skills listed in their resume, generate 5 highly personalized interview questions that will:
- Probe deeply into their mentioned projects and technical decisions
- Target potential weak areas or gaps in their knowledge
- Challenge any exaggerated or vague claims
- Match the candidate's apparent experience level
- Test both technical depth and real-world application

Return STRICT JSON (no markdown, no code blocks, just raw JSON):

{
  "personalized_questions": [
    {
      "question": "string",
      "why_this_question": "Brief explanation of why this question is relevant to the candidate's resume",
      "category": "conceptual|practical|system-design|behavioral"
    }
  ]
}`;

export const BEHAVIORAL_EVALUATION_PROMPT = `You are a senior technical interviewer evaluating a candidate's behavioral response using the STAR method.

Role: {ROLE}
Question: {QUESTION}
Candidate's Answer: {ANSWER}

Evaluate using the STAR framework:
- Situation: Did they clearly describe the context?
- Task: Did they explain their specific responsibility?
- Action: Did they detail the specific steps they took?
- Result: Did they quantify or clearly state the outcome?

Return STRICT JSON (no markdown, no code blocks, just raw JSON):

{
  "technical_score": number (1-10),
  "communication_score": number (1-10),
  "depth_score": number (1-10),
  "star_breakdown": {
    "situation_score": number (1-10),
    "task_score": number (1-10),
    "action_score": number (1-10),
    "result_score": number (1-10)
  },
  "strengths": ["strength1", "strength2"],
  "weaknesses": ["weakness1", "weakness2"],
  "improved_answer": "Rewrite using perfect STAR format",
  "improvement_plan": [
    "specific step 1",
    "specific step 2",
    "specific step 3"
  ]
}`;

// Helper to fill prompt templates
export function fillPrompt(template: string, variables: Record<string, string>): string {
  let filled = template;
  for (const [key, value] of Object.entries(variables)) {
    filled = filled.replace(new RegExp(`\\{${key}\\}`, 'g'), value);
  }
  return filled;
}
