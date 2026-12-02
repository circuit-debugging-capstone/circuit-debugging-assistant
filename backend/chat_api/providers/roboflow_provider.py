# added
import base64
import json
from urllib.request import Request, urlopen

from .base import ImageInput

MODEL_ID = "newbreadboard/3"
PREDICTION_FIELDS = ("class", "confidence", "x", "y", "width", "height")


def detect_photo(photo: ImageInput, api_key: str) -> dict:
    request = Request(
        f"https://serverless.roboflow.com/{MODEL_ID}",
        data=base64.b64encode(photo.data),
        headers={"Content-Type": "application/x-www-form-urlencoded"},
        method="POST",
    )
    request.add_unredirected_header("Authorization", f"Bearer {api_key}")
    with urlopen(request, timeout=45) as response:
        result = json.load(response)

    image = result["image"]
    width, height = image["width"], image["height"]
    if not (type(width) is int and type(height) is int and width > 0 and height > 0):
        raise ValueError("Invalid image dimensions")

    predictions = result["predictions"]
    if not isinstance(predictions, list):
        raise ValueError("Invalid predictions")

    return {
        "model": MODEL_ID,
        "image": {"width": width, "height": height},
        "predictions": [
            {field: prediction[field] for field in PREDICTION_FIELDS}
            for prediction in predictions
        ],
    }
