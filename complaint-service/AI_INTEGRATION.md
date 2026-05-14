# AI Integration

The complaint module is already wired to call an external Python AI service.

## Where the integration lives

- Java client: `src/main/java/com/panchayat/smartvillage/client/AiServiceClient.java`
- AI call usage: `src/main/java/com/panchayat/smartvillage/serviceImp/ComplaintServiceImpl.java`
- Base URL config: `src/main/resources/application.properties`

## What the Java service sends

When a complaint is created, or when the manual analysis endpoint is called, the backend sends JSON like this to the Python service:

```json
{
  "title": "Broken street light near bus stop",
  "description": "The light has not worked for three days and the road is dark at night.",
  "category": "Other",
  "text": "Broken street light near bus stop. The light has not worked for three days and the road is dark at night."
}
```

## Expected Python endpoint

- Method: `POST`
- Path: `/analyze` or `/predict`
- Base URL: `http://127.0.0.1:8000` by default

You can change either one in `application.properties`:

```properties
ai.service.url=http://127.0.0.1:8000
ai.service.predict-path=/analyze
```

The complaint backend now tries the configured path first and then falls back to `/analyze` and `/predict` automatically if needed.

## Accepted response shapes

The Java backend can read either a flat response or a nested `data` response.

Flat response example:

```json
{
  "predicted_category": "Street Light",
  "summary": "Street light is not working near the bus stop.",
  "confidence": 0.94,
  "model": "complaint-ai-v1"
}
```

Nested response example:

```json
{
  "data": {
    "predicted_category": "Street Light",
    "summary": "Street light is not working near the bus stop.",
    "confidence": 0.94,
    "model": "complaint-ai-v1"
  }
}
```

## Fields the Java backend understands

For category it accepts:

- `predicted_category`
- `predictedCategory`
- `category`
- `label`
- `prediction`

For summary it accepts:

- `summary`
- `summary_text`
- `summarization`
- `generated_summary`
- `generatedSummary`

For confidence it accepts:

- `confidence`
- `score`
- `probability`

For model name it accepts:

- `model`
- `model_name`
- `modelName`

## How it behaves in complaints

- If the user chooses `Other`, the AI predicted category can replace it.
- AI summary, confidence, model name, and processed time are stored with the complaint.
- If the AI service is down, complaint creation still works and falls back to manual category selection.

## Useful backend endpoint for testing

You can test the bridge without creating a complaint:

`POST /api/complaints/intelligence/analyze`

Example body:

```json
{
  "title": "Water leakage in main road",
  "description": "Pipeline is leaking continuously near the school entrance.",
  "category": "Other"
}
```
