const APP_ID = import.meta.env.VITE_APP_ID || 'app-7ye1gt0567ep';
const API_URL = 'https://api-integrations.appmedo.com/app-7ye1gt0567ep/api-Xa6JZ58oPMEa/v1beta/models/gemini-3-pro-image-preview:generateContent';

interface NanoBananaResponse {
  status: number;
  msg: string;
  candidates: Array<{
    content: {
      role: string;
      parts: Array<{
        text: string;
      }>;
    };
    finishReason: string;
    safetyRatings: Array<unknown>;
  }>;
}

export async function convertImageToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const base64String = reader.result as string;
      const base64Data = base64String.split(',')[1];
      resolve(base64Data);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export async function generateEmoji(imageFile: File): Promise<string> {
  const base64Image = await convertImageToBase64(imageFile);
  
  const mimeType = imageFile.type as 'image/png' | 'image/jpeg' | 'image/webp';
  
  const prompt = `Turn the people or pets in this photo into a fun hand-drawn sticker with these characteristics:
- Minimalist, ugly-cute line drawing (doodle style)
- White background
- Exaggerated expressions (extremely shocked/judgemental/lazy based on the photo)
- Cute doodle accessories around the head (sweat drops, question marks, or sparkles)
- Handwritten text at the bottom with options like 'Hurry up / Tired / Observing from the shadows'
- Messy and funny text style
- Black line art with occasional pops of bright colors (yellow, pink, light blue) for decorative elements
- Hand-drawn, slightly wobbly lines with varying thickness`;

  const payload = {
    contents: [
      {
        parts: [
          {
            inline_data: {
              mime_type: mimeType,
              data: base64Image
            }
          },
          {
            text: prompt
          }
        ]
      }
    ]
  };

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 300000);

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-App-Id': APP_ID
      },
      body: JSON.stringify(payload),
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: NanoBananaResponse = await response.json();

    if (data.status === 999) {
      throw new Error(data.msg);
    }

    if (data.status !== 0) {
      throw new Error(data.msg || 'Failed to generate emoji');
    }

    if (!data.candidates || data.candidates.length === 0) {
      throw new Error('No emoji generated');
    }

    const textContent = data.candidates[0].content.parts[0].text;
    
    const imageMatch = textContent.match(/!\[.*?\]\((data:image\/[^;]+;base64,[^)]+)\)/);
    
    if (!imageMatch || !imageMatch[1]) {
      throw new Error('Failed to extract generated image');
    }

    return imageMatch[1];
  } catch (error) {
    clearTimeout(timeoutId);
    
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        throw new Error('Request timeout. Please try again.');
      }
      throw error;
    }
    
    throw new Error('An unexpected error occurred');
  }
}
