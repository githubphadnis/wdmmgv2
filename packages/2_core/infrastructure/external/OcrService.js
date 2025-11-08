// packages/2_core/infrastructure/external/OcrService.js

// This is the direct URL for Google Vision's REST API
const VISION_API_URL = 'https://vision.googleapis.com/v1/images:annotate';
const API_KEY = process.env.GCLOUD_VISION_API_KEY;

export class OcrService {
    async extractText(base64Image) {
        console.log('--- REAL OCR SERVICE: Calling Google Vision (REST API Key) ---');

        if (!API_KEY) {
            throw new Error('Google Vision API Error: GCLOUD_VISION_API_KEY is not set in .env file.');
        }

        const requestBody = {
            requests: [
                {
                    image: {
                        content: base64Image,
                    },
                    features: [
                        {
                            type: 'TEXT_DETECTION',
                        },
                    ],
                },
            ],
        };

        try {
            const response = await fetch(`${VISION_API_URL}?key=${API_KEY}`, {
                method: 'POST',
                body: JSON.stringify(requestBody),
                headers: {
                    'Content-Type': 'application/json',
                },
            });

            const data = await response.json();

            // Handle errors from the API
            if (!response.ok || data.error) {
                console.error('Google Vision API Error:', data.error);
                throw new Error(data.error?.message || 'Failed to process image with Google Vision.');
            }

            // Extract the text
            const textAnnotation = data.responses?.[0]?.fullTextAnnotation;
            
            if (textAnnotation) {
                console.log('--- REAL OCR: Text extracted ---');
                return textAnnotation.text;
            } else {
                console.log('--- REAL OCR: No text found ---');
                return null;
            }

        } catch (error) {
            console.error('Google Vision API Error:', error.message);
            throw new Error(`Failed to extract text from image: ${error.message}`);
        }
    }
}