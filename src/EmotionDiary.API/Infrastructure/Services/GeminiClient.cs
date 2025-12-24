using System.Text;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace EmotionDiary.API.Infrastructure.Services;

public class GeminiClient
{
    private readonly HttpClient _httpClient;
    private readonly IConfiguration _configuration;

    public GeminiClient(HttpClient httpClient, IConfiguration configuration)
    {
        _httpClient = httpClient;
        _configuration = configuration;
    }

    public async Task<string> GenerateAsync(string prompt)
    {
        var apiKey = _configuration["Gemini:ApiKey"];
        var model = "gemini-2.5-flash";

        if (string.IsNullOrEmpty(apiKey))
        {
            return "Gemini API Key is missing in configuration. Please check your appsettings.json or environment variables.";
        }

        var url = $"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={apiKey}";

        var requestBody = new GeminiRequest
        {
            Contents = new[]
            {
                new GeminiContent
                {
                    Parts = new[]
                    {
                        new GeminiPart { Text = prompt }
                    }
                }
            }
        };

        var json = JsonSerializer.Serialize(requestBody, new JsonSerializerOptions { PropertyNamingPolicy = JsonNamingPolicy.CamelCase });
        var content = new StringContent(json, Encoding.UTF8, "application/json");

        try
        {
            var response = await _httpClient.PostAsync(url, content);

            if (!response.IsSuccessStatusCode)
            {
                var errorContent = await response.Content.ReadAsStringAsync();
                return $"Gemini API Error: {response.StatusCode} - {errorContent}";
            }

            var responseString = await response.Content.ReadAsStringAsync();
            var geminiResponse = JsonSerializer.Deserialize<GeminiResponse>(responseString, new JsonSerializerOptions { PropertyNamingPolicy = JsonNamingPolicy.CamelCase });

            if (geminiResponse?.Candidates != null && geminiResponse.Candidates.Length > 0)
            {
                var text = geminiResponse.Candidates[0].Content?.Parts?[0]?.Text;
                return text ?? "Empty response from Gemini.";
            }

            return "No candidates returned from Gemini.";
        }
        catch (Exception ex)
        {
            return $"Exception calling Gemini API: {ex.Message}";
        }
    }
}

public class GeminiRequest
{
    public GeminiContent[] Contents { get; set; } = Array.Empty<GeminiContent>();
}

public class GeminiContent
{
    public GeminiPart[] Parts { get; set; } = Array.Empty<GeminiPart>();
}

public class GeminiPart
{
    public string Text { get; set; } = string.Empty;
}

public class GeminiResponse
{
    public GeminiCandidate[]? Candidates { get; set; }
}

public class GeminiCandidate
{
    public GeminiContent? Content { get; set; }
    public string? FinishReason { get; set; }
}
