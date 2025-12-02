from flask import Flask, request, send_file
from ultralytics import YOLO
from PIL import Image, ImageDraw
import io

app = Flask(__name__)

# Load YOLOv8 model
model = YOLO(r"E:\Project\bot-dc\model\negatif_model_v2.pt")
print("YOLOv8 model loaded!")

def detect_objects(image: Image.Image):
    results = model(image)  # detect otomatis
    boxes = results[0].boxes.xyxy.cpu().numpy()  # ambil bounding boxes
    draw = ImageDraw.Draw(image)
    for box in boxes:
        x1, y1, x2, y2 = box
        draw.rectangle([x1, y1, x2, y2], outline="red", width=3)
    
    buf = io.BytesIO()
    image.save(buf, format="PNG")
    buf.seek(0)
    
    return buf, len(boxes)

@app.route("/detect", methods=["POST"])
def detect():
    file = request.files['image']
    image = Image.open(file.stream).convert("RGB")
    result_image, count = detect_objects(image)
    
    response = send_file(result_image, mimetype='image/png')
    response.headers['X-Detections-Count'] = str(count)
    return response

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)
