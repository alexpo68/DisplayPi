"""Small HTTP client for optional AI providers. All tokens stay server-side."""
import json
import math
import urllib.error
import urllib.request
from urllib.parse import quote

PROVIDERS = {
    "openai": {"name": "OpenAI", "text_model": "gpt-6-luna", "image_model": "gpt-image-2.6-flare", "pricing": "A consumo"},
    "gemini": {"name": "Google Gemini", "text_model": "gemini-3.5-flash-lite", "image_model": "gemini-nano-banana-3", "pricing": "Quote gratuite se disponibili (testo)"},
}


def request_json(url, payload, headers):
    request = urllib.request.Request(url, data=json.dumps(payload).encode(),
        headers={"Content-Type": "application/json", **headers}, method="POST")
    try:
        with urllib.request.urlopen(request, timeout=150) as response:
            return json.load(response)
    except urllib.error.HTTPError as error:
        # Never pass upstream response bodies or headers to the browser.
        raise ValueError(f"Il fornitore AI ha risposto con errore {error.code}. Verifica chiave, modello e quota.") from None
    except (OSError, TimeoutError):
        raise ValueError("Il fornitore AI non è raggiungibile. Verifica la connessione.") from None


def image_size(width, height):
    ratio = max(1 / 3, min(3, width / height))
    target = max(720000, min(2000000, width * height))
    w = math.ceil(math.sqrt(target * ratio) / 16) * 16
    h = math.ceil(math.sqrt(target / ratio) / 16) * 16
    return f"{w}x{h}"


def generate(provider, config, kind, prompt, width, height, max_chars, references, operation="create"):
    key = config.get("key", "")
    if not key:
        raise ValueError("Configura la chiave API del fornitore nelle impostazioni AI.")
    model = config["text_model" if kind == "text" else "image_model"]
    if not model:
        raise ValueError("Seleziona un modello per questo tipo di contenuto.")

    if provider == "openai":
        headers = {"Authorization": f"Bearer {key}"}
        if kind == "text":
            content = [{"type": "input_text", "text": prompt}]
            content.extend({"type": "input_image", "image_url": ref, "detail": "low"} for ref in references)
            answer = request_json("https://api.openai.com/v1/responses", {
                "model": model, "input": [{"role": "user", "content": content}],
                "max_output_tokens": max(32, min(900, max_chars * 2)), "store": False,
            }, headers)
            return {"kind": "text", "text": " ".join(
                part["text"] for item in answer.get("output", [])
                for part in item.get("content", []) if part.get("type") == "output_text"
            ).strip()}
        size = image_size(width, height) if model.startswith("gpt-image-2") else (
            "1024x1024" if abs(width / height - 1) < .15 else
            "1536x1024" if width > height else "1024x1536")
        transparent = operation == "background" and any(word in prompt.lower().split("richiesta:")[-1] for word in ("rimuov", "trasparent", "elimina"))
        output_format = "png" if transparent else "jpeg"
        payload = {"model": model, "prompt": prompt, "size": size,
                   "quality": "low", "output_format": output_format}
        if transparent:
            payload["background"] = "transparent"
        else:
            payload["output_compression"] = 85
        endpoint = "generations"
        if references:
            endpoint = "edits"
            payload["images"] = [{"image_url": ref} for ref in references]
        answer = request_json(f"https://api.openai.com/v1/images/{endpoint}", payload, headers)
        return {"kind": "image", "data": f"data:image/{output_format};base64," + answer["data"][0]["b64_json"]}

    if kind == "text":
        answer = request_json(
            f"https://generativelanguage.googleapis.com/v1beta/models/{quote(model, safe='-._')}:generateContent",
            {"contents": [{"parts": [{"text": prompt}]}],
             "generationConfig": {"maxOutputTokens": max(64, min(900, max_chars * 3))}},
            {"x-goog-api-key": key},
        )
        output = [part for candidate in answer.get("candidates", [])
                  for part in candidate.get("content", {}).get("parts", []) if not part.get("thought")]
        return {"kind": "text", "text": " ".join(part.get("text", "") for part in output).strip()}

    inputs = [{"type": "text", "text": prompt}]
    for ref in references:
        mime, data = ref.split(";base64,", 1)
        inputs.append({"type": "image", "mime_type": mime[5:], "data": data})
    ratios = {"1:1": 1, "2:3": 2/3, "3:2": 3/2, "3:4": 3/4, "4:3": 4/3,
              "4:5": 4/5, "5:4": 5/4, "9:16": 9/16, "16:9": 16/9, "21:9": 21/9}
    aspect = min(ratios, key=lambda item: abs(math.log(ratios[item] / (width / height))))
    answer = request_json("https://generativelanguage.googleapis.com/v1beta/interactions", {
        "model": model, "input": inputs, "store": False,
        "response_format": {"type": "image", "mime_type": "image/png", "aspect_ratio": aspect, "image_size": "1K"},
    }, {"x-goog-api-key": key, "Api-Revision": "2026-05-20"})
    images = [answer.get("output_image", {})]
    images.extend(part for step in answer.get("steps", []) if step.get("type") == "model_output"
                  for part in step.get("content", []) if part.get("type") == "image")
    for image in images:
        if image and image.get("data"):
            return {"kind": "image", "data": f"data:{image.get('mime_type', 'image/png')};base64,{image['data']}"}
    raise ValueError("Il modello non ha restituito un'immagine. Verifica il modello scelto.")
