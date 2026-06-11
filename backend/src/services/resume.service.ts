import { analyzeResume as aiAnalyzeResume } from '../ai/openai.client';
import { AppError } from '../middleware/error.middleware';
import { logger } from '../utils/logger';

// Dynamically import pdf-parse to handle its CommonJS nature
async function extractTextFromPDF(buffer: Buffer): Promise<string> {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const pdfParse = require('pdf-parse');
    const data = await pdfParse(buffer);
    return data.text;
  } catch (error) {
    logger.error('Failed to parse PDF:', error);
    throw new AppError('Failed to parse the PDF file. Please ensure it is a valid PDF.', 400);
  }
}

export async function processResume(fileBuffer: Buffer) {
  const resumeText = await extractTextFromPDF(fileBuffer);

  if (!resumeText || resumeText.trim().length < 50) {
    throw new AppError(
      'Could not extract sufficient text from the PDF. Please ensure the PDF contains readable text.',
      400
    );
  }

  logger.info(`Extracted ${resumeText.length} characters from resume`);

  // Analyze with AI
  const analysis = await aiAnalyzeResume(resumeText);

  return {
    extractedText: resumeText.substring(0, 500) + '...', // Return preview only
    personalizedQuestions: analysis.personalized_questions,
  };
}
