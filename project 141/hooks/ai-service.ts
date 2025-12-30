interface AIRecommendationResponse {
  skincare: string;
  haircare: string;
}

/**
 * Simulates AI recommendations based on a shower video
 */
export async function getAIRecommendations(
  videoUri: string
): Promise<AIRecommendationResponse> {
  try {
    console.log('Requesting AI recommendations for video:', videoUri);

    // Simulate network delay
    await new Promise<void>(resolve => setTimeout(resolve, 1500));

    const hour = new Date().getHours();

    let skincare = '';
    let haircare = '';

    if (hour < 12) {
      skincare =
        'Hot morning showers can dry your skin. Use lukewarm water and apply a ceramide-based moisturizer right after showering. Vitamin C serum can help brighten skin.';
      haircare =
        'Washing hair daily strips natural oils. Switch to a sulfate-free shampoo and wash every other day. Use a leave-in conditioner with argan oil.';
    } else if (hour < 18) {
      skincare =
        'Add a gentle exfoliant 2–3 times per week. Use a hyaluronic acid serum followed by a lightweight, non-comedogenic moisturizer.';
      haircare =
        'Frizz indicates moisture loss. Use a weekly protein treatment and dry hair with a microfiber towel instead of rubbing.';
    } else {
      skincare =
        'Your skin may be sensitive in the evening. Add niacinamide to strengthen the skin barrier and switch to fragrance-free body wash.';
      haircare =
        'Use a deep conditioning mask twice a week. Avoid heat styling and apply lightweight oil to hair ends.';
    }

    return { skincare, haircare };
  } catch (error) {
    console.error('Error getting AI recommendations:', error);
    throw new Error('Failed to get AI recommendations');
  }
}

/**
 * Simulates uploading a video for AI analysis
 */
export async function uploadVideoForAnalysis(
  videoUri: string
): Promise<string> {
  try {
    console.log('Uploading video for analysis:', videoUri);

    await new Promise<void>(resolve => setTimeout(resolve, 2000));

    return `analysis_${Date.now()}`;
  } catch (error) {
    console.error('Error uploading video for analysis:', error);
    throw new Error('Failed to upload video for analysis');
  }
}

/**
 * Sends a prompt to an AI text endpoint
 */
export async function getAIMessage(prompt: string): Promise<string> {
  try {
    const response = await fetch('https://toolkit.rork.com/text/llm/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages: [
          {
            role: 'system',
            content:
              'You are an AI assistant specializing in skincare and haircare recommendations.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
      }),
    });

    if (!response.ok) {
      throw new Error('Network response failed');
    }

    const data = await response.json();
    return data.completion;
  } catch (error) {
    console.error('Error getting AI message:', error);
    return 'Unable to analyze your routine right now. Please try again later.';
  }
}
