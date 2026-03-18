import os
import re
import json
import math
import time
import traceback
from pathlib import Path
from typing import Dict, List, Tuple

import requests
from PIL import Image, ImageDraw, ImageFont


# =========================
# CONFIG
# =========================
ROOT_DIR = Path("D:/system_design/qwen_gifs")
PROGRESS_FILE = Path("progress_architecture.json")

LM_STUDIO_URL = "http://127.0.0.1:1234/v1/chat/completions"
MODEL_NAME = "qwen2.5-7b-instruct"   # change if needed

CANVAS_W = 1400
CANVAS_H = 820
FRAME_DURATION_MS = 900
LOOP = 0
REQUEST_TIMEOUT = 180
RETRY_COUNT = 2

ANIMATION_TYPES = [
    "frontpage",
    "explanation",
    "scenario_1",
    "scenario_2",
    "scenario_3",
]

FONT_CANDIDATES = [
    "C:/Windows/Fonts/arial.ttf",
    "C:/Windows/Fonts/calibri.ttf",
    "C:/Windows/Fonts/segoeui.ttf",
]


# =========================
# FONT HELPERS
# =========================
def load_font(size: int):
    for fp in FONT_CANDIDATES:
        if os.path.exists(fp):
            try:
                return ImageFont.truetype(fp, size=size)
            except Exception:
                pass
    return ImageFont.load_default()


TITLE_FONT = load_font(34)
LABEL_FONT = load_font(22)
SMALL_FONT = load_font(18)


# =========================
# FILE HELPERS
# =========================
def read_text(path: Path) -> str:
    return path.read_text(encoding="utf-8", errors="ignore")


def write_json(path: Path, data: dict) -> None:
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False), encoding="utf-8")


def load_json(path: Path, default):
    if not path.exists():
        return default
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        return default


def list_topic_dirs(root: Path) -> List[Path]:
    if not root.exists():
        raise FileNotFoundError(f"Root folder not found: {root}")
    return sorted([p for p in root.iterdir() if p.is_dir()], key=lambda x: x.name.lower())


# =========================
# CONTEXT PARSER
# =========================
def parse_context(content: str) -> Dict:
    topic = ""
    context = ""
    scenarios = []

    m = re.search(r"Topic:\s*(.+)", content, flags=re.IGNORECASE)
    if m:
        topic = m.group(1).strip()

    m = re.search(r"Context:\s*(.*?)(?:Scenario Questions:|$)", content, flags=re.IGNORECASE | re.DOTALL)
    if m:
        context = m.group(1).strip()

    scenarios = re.findall(r"^\s*\d+\.\s*(.+)$", content, flags=re.MULTILINE)

    return {
        "topic": topic,
        "context": context,
        "scenarios": [s.strip() for s in scenarios if s.strip()]
    }


# =========================
# PROGRESS
# =========================
def init_progress(topic_dirs: List[Path]) -> dict:
    data = {"items": []}
    for topic_dir in topic_dirs:
        for anim in ANIMATION_TYPES:
            data["items"].append({
                "topic_folder": topic_dir.name,
                "animation_type": anim,
                "status": "pending"
            })
    return data


def ensure_progress(root: Path) -> dict:
    topic_dirs = list_topic_dirs(root)
    existing = load_json(PROGRESS_FILE, None)
    if existing and "items" in existing:
        return existing
    data = init_progress(topic_dirs)
    write_json(PROGRESS_FILE, data)
    return data


def save_progress(progress: dict) -> None:
    write_json(PROGRESS_FILE, progress)


def find_next_pending(progress: dict):
    for item in progress["items"]:
        if item["status"] == "pending":
            return item
    return None


def mark_status(progress: dict, topic_folder: str, animation_type: str, status: str, error: str = "") -> None:
    for item in progress["items"]:
        if item["topic_folder"] == topic_folder and item["animation_type"] == animation_type:
            item["status"] = status
            if error:
                item["error"] = error
            elif "error" in item:
                del item["error"]
            break
    save_progress(progress)


# =========================
# LM STUDIO
# =========================
def call_lm_studio(topic: str, context: str, scenarios: List[str], animation_type: str) -> dict:
    scenario_text = "\n".join(f"- {s}" for s in scenarios) if scenarios else "None"

    system_prompt = """
You are a system design diagram planner.

Return ONLY valid JSON.
No markdown.
No explanation outside JSON.

You must output a topic-specific architecture diagram plan.
Use nodes, arrows, and frame-by-frame highlights.
Generic outputs are invalid.
"""

    user_prompt = f"""
Create one JSON diagram animation plan.

TOPIC:
{topic}

CONTEXT:
{context}

SCENARIOS:
{scenario_text}

ANIMATION TYPE:
{animation_type}

Return JSON with this exact structure:
{{
  "topic": "{topic}",
  "animation_type": "{animation_type}",
  "title": "...",
  "subtitle": "...",
  "nodes": [
    {{
      "id": "n1",
      "label": "Client",
      "type": "client",
      "x": 0.12,
      "y": 0.45
    }},
    {{
      "id": "n2",
      "label": "API Gateway",
      "type": "gateway",
      "x": 0.32,
      "y": 0.45
    }}
  ],
  "edges": [
    {{
      "from": "n1",
      "to": "n2",
      "label": "request"
    }}
  ],
  "frames": [
    {{
      "caption": "...",
      "active_nodes": ["n1"],
      "active_edges": []
    }},
    {{
      "caption": "...",
      "active_nodes": ["n1", "n2"],
      "active_edges": ["n1->n2"]
    }}
  ]
}}

Rules:
- All x and y values must be between 0.08 and 0.92.
- Use 4 to 8 nodes.
- Use 3 to 10 edges.
- The layout must be meaningful for the topic.
- Use topic-specific node types such as:
  client, gateway, service, database, cache, queue, shard, balancer, replica, broker, worker, auth, storage, search, stream
- For frontpage: simpler, attractive, core architecture only.
- For explanation: show the full main flow.
- For scenario_1/2/3: adapt the architecture and frame captions to that scenario.
- For consistency topics like ACID vs BASE, you may show transaction coordinator, primary DB, replicas, sync/async replication.
- For API Gateway, show clients, gateway, auth/routing, backend services.
- For load balancing, show clients, balancer, multiple servers.
- For caching, show client/service/cache/database.
- For sharding, show router and multiple shard DBs.
- Each frame must progressively highlight the mechanism.
"""

    payload = {
        "model": MODEL_NAME,
        "messages": [
            {"role": "system", "content": system_prompt.strip()},
            {"role": "user", "content": user_prompt.strip()},
        ],
        "temperature": 0.2,
    }

    response = requests.post(LM_STUDIO_URL, json=payload, timeout=REQUEST_TIMEOUT)
    response.raise_for_status()
    data = response.json()
    content = data["choices"][0]["message"]["content"].strip()

    if content.startswith("```"):
        content = re.sub(r"^```(?:json)?", "", content).strip()
        content = re.sub(r"```$", "", content).strip()

    try:
        return json.loads(content)
    except Exception:
        m = re.search(r"\{.*\}", content, flags=re.DOTALL)
        if not m:
            raise ValueError("Model did not return valid JSON.")
        return json.loads(m.group(0))


def fallback_plan(topic: str, context: str, scenarios: List[str], animation_type: str) -> dict:
    # Safe fallback with actual nodes/arrows
    title = topic
    subtitle = animation_type.replace("_", " ").title()

    nodes = [
        {"id": "n1", "label": "Clients", "type": "client", "x": 0.12, "y": 0.45},
        {"id": "n2", "label": "Service Layer", "type": "service", "x": 0.35, "y": 0.45},
        {"id": "n3", "label": "Cache", "type": "cache", "x": 0.58, "y": 0.28},
        {"id": "n4", "label": "Database", "type": "database", "x": 0.58, "y": 0.62},
        {"id": "n5", "label": "Replicas", "type": "replica", "x": 0.82, "y": 0.62},
    ]
    edges = [
        {"from": "n1", "to": "n2", "label": "request"},
        {"from": "n2", "to": "n3", "label": "lookup"},
        {"from": "n2", "to": "n4", "label": "query"},
        {"from": "n4", "to": "n5", "label": "replicate"},
    ]
    frames = [
        {"caption": f"{topic}: request enters the system", "active_nodes": ["n1", "n2"], "active_edges": ["n1->n2"]},
        {"caption": "service checks fast path and storage path", "active_nodes": ["n2", "n3", "n4"], "active_edges": ["n2->n3", "n2->n4"]},
        {"caption": "state is stored and propagated", "active_nodes": ["n4", "n5"], "active_edges": ["n4->n5"]},
        {"caption": "topic-specific system behavior under load or failure", "active_nodes": ["n1", "n2", "n4"], "active_edges": ["n1->n2", "n2->n4"]},
    ]
    return {
        "topic": topic,
        "animation_type": animation_type,
        "title": title,
        "subtitle": subtitle,
        "nodes": nodes,
        "edges": edges,
        "frames": frames,
    }


def generate_plan(topic: str, context: str, scenarios: List[str], animation_type: str) -> dict:
    last_error = None
    for _ in range(RETRY_COUNT):
        try:
            return call_lm_studio(topic, context, scenarios, animation_type)
        except Exception as e:
            last_error = e
            time.sleep(1.2)
    print(f"[WARN] fallback plan used for {topic} / {animation_type}: {last_error}")
    return fallback_plan(topic, context, scenarios, animation_type)


# =========================
# DRAWING HELPERS
# =========================
NODE_COLORS = {
    "client": (87, 140, 255),
    "gateway": (116, 78, 194),
    "service": (45, 179, 130),
    "database": (255, 159, 67),
    "cache": (0, 184, 148),
    "queue": (214, 48, 49),
    "shard": (232, 67, 147),
    "balancer": (9, 132, 227),
    "replica": (253, 203, 110),
    "broker": (108, 92, 231),
    "worker": (85, 239, 196),
    "auth": (52, 73, 94),
    "storage": (230, 126, 34),
    "search": (46, 204, 113),
    "stream": (192, 57, 43),
}
DEFAULT_NODE_COLOR = (99, 110, 114)
BG = (246, 248, 252)
CARD = (255, 255, 255)
TEXT = (33, 37, 41)
MUTED = (99, 110, 114)
EDGE = (170, 180, 195)
ACTIVE = (231, 76, 60)


def norm_to_px(x: float, y: float) -> Tuple[int, int]:
    return int(x * CANVAS_W), int(y * CANVAS_H)


def draw_arrow(draw: ImageDraw.ImageDraw, p1: Tuple[int, int], p2: Tuple[int, int], color, width=5):
    draw.line([p1, p2], fill=color, width=width)

    angle = math.atan2(p2[1] - p1[1], p2[0] - p1[0])
    arrow_len = 18
    a1 = angle + math.pi * 0.85
    a2 = angle - math.pi * 0.85

    x3 = p2[0] + arrow_len * math.cos(a1)
    y3 = p2[1] + arrow_len * math.sin(a1)
    x4 = p2[0] + arrow_len * math.cos(a2)
    y4 = p2[1] + arrow_len * math.sin(a2)

    draw.polygon([p2, (x3, y3), (x4, y4)], fill=color)


def node_box(draw: ImageDraw.ImageDraw, cx: int, cy: int, w: int, h: int, fill, outline, radius=20):
    x1 = cx - w // 2
    y1 = cy - h // 2
    x2 = cx + w // 2
    y2 = cy + h // 2
    draw.rounded_rectangle([x1, y1, x2, y2], radius=radius, fill=fill, outline=outline, width=3)
    return x1, y1, x2, y2


def draw_database_icon(draw: ImageDraw.ImageDraw, cx: int, cy: int, w: int, h: int, fill, outline):
    x1, y1, x2, y2 = cx - w // 2, cy - h // 2, cx + w // 2, cy + h // 2
    draw.rectangle([x1, y1 + 18, x2, y2 - 18], fill=fill, outline=outline, width=3)
    draw.ellipse([x1, y1, x2, y1 + 36], fill=fill, outline=outline, width=3)
    draw.ellipse([x1, y2 - 36, x2, y2], fill=fill, outline=outline, width=3)
    return x1, y1, x2, y2


def draw_cache_icon(draw: ImageDraw.ImageDraw, cx: int, cy: int, w: int, h: int, fill, outline):
    x1, y1, x2, y2 = cx - w // 2, cy - h // 2, cx + w // 2, cy + h // 2
    draw.rounded_rectangle([x1, y1, x2, y2], radius=16, fill=fill, outline=outline, width=3)
    for i in range(3):
        yy = y1 + 18 + i * 22
        draw.line([(x1 + 20, yy), (x2 - 20, yy)], fill=outline, width=2)
    return x1, y1, x2, y2


def draw_queue_icon(draw: ImageDraw.ImageDraw, cx: int, cy: int, w: int, h: int, fill, outline):
    x1, y1, x2, y2 = cx - w // 2, cy - h // 2, cx + w // 2, cy + h // 2
    draw.rounded_rectangle([x1, y1, x2, y2], radius=16, fill=fill, outline=outline, width=3)
    for i in range(4):
        bx = x1 + 18 + i * 22
        draw.rectangle([bx, y1 + 18, bx + 14, y2 - 18], outline=outline, width=2)
    return x1, y1, x2, y2


def draw_node(draw: ImageDraw.ImageDraw, node: dict, active: bool) -> Tuple[int, int]:
    node_type = node.get("type", "service")
    color = NODE_COLORS.get(node_type, DEFAULT_NODE_COLOR)
    fill = color if active else tuple(min(255, c + 90) for c in color)
    outline = ACTIVE if active else (70, 80, 95)

    cx, cy = norm_to_px(node["x"], node["y"])

    if node_type in {"database", "shard", "replica"}:
        draw_database_icon(draw, cx, cy, 150, 110, fill, outline)
    elif node_type == "cache":
        draw_cache_icon(draw, cx, cy, 150, 96, fill, outline)
    elif node_type == "queue" or node_type == "broker" or node_type == "stream":
        draw_queue_icon(draw, cx, cy, 150, 96, fill, outline)
    else:
        node_box(draw, cx, cy, 170, 96, fill, outline)

    label = node.get("label", node.get("id", "node"))
    bbox = draw.textbbox((0, 0), label, font=LABEL_FONT)
    tw = bbox[2] - bbox[0]
    draw.text((cx - tw / 2, cy - 10), label, font=LABEL_FONT, fill=(255, 255, 255) if active else TEXT)

    return cx, cy


def edge_key(edge: dict) -> str:
    return f'{edge["from"]}->{edge["to"]}'


def draw_caption(draw: ImageDraw.ImageDraw, caption: str):
    x1, y1, x2, y2 = 40, CANVAS_H - 115, CANVAS_W - 40, CANVAS_H - 35
    draw.rounded_rectangle([x1, y1, x2, y2], radius=18, fill=(255, 255, 255), outline=(220, 226, 234), width=2)
    draw.text((60, y1 + 24), caption, font=LABEL_FONT, fill=TEXT)


def render_frame(plan: dict, frame: dict) -> Image.Image:
    img = Image.new("RGB", (CANVAS_W, CANVAS_H), BG)
    draw = ImageDraw.Draw(img)

    # Header
    draw.rectangle([0, 0, CANVAS_W, 88], fill=(24, 39, 58))
    title = plan.get("title", plan.get("topic", "Topic"))
    subtitle = plan.get("subtitle", plan.get("animation_type", ""))
    draw.text((28, 16), title, font=TITLE_FONT, fill=(255, 255, 255))
    draw.text((30, 54), subtitle, font=SMALL_FONT, fill=(210, 220, 235))

    # Diagram area card
    draw.rounded_rectangle([28, 110, CANVAS_W - 28, CANVAS_H - 140], radius=24, fill=CARD, outline=(220, 226, 234), width=2)

    nodes = plan.get("nodes", [])
    edges = plan.get("edges", [])
    node_lookup = {n["id"]: n for n in nodes}
    positions = {n["id"]: norm_to_px(n["x"], n["y"]) for n in nodes}

    active_nodes = set(frame.get("active_nodes", []))
    active_edges = set(frame.get("active_edges", []))

    # Draw edges first
    for e in edges:
        f = e["from"]
        t = e["to"]
        p1 = positions[f]
        p2 = positions[t]
        is_active = edge_key(e) in active_edges
        draw_arrow(draw, p1, p2, ACTIVE if is_active else EDGE, width=6 if is_active else 4)

        label = e.get("label", "")
        if label:
            mx = (p1[0] + p2[0]) // 2
            my = (p1[1] + p2[1]) // 2 - 18
            bbox = draw.textbbox((0, 0), label, font=SMALL_FONT)
            tw = bbox[2] - bbox[0]
            th = bbox[3] - bbox[1]
            draw.rounded_rectangle([mx - tw/2 - 8, my - 4, mx + tw/2 + 8, my + th + 4], radius=10, fill=(255, 255, 255))
            draw.text((mx - tw/2, my), label, font=SMALL_FONT, fill=TEXT)

    # Draw nodes
    for n in nodes:
        draw_node(draw, n, n["id"] in active_nodes)

    draw_caption(draw, frame.get("caption", ""))

    return img


def plan_to_frames(plan: dict) -> List[Image.Image]:
    frames = plan.get("frames", [])
    if not frames:
        frames = [{"caption": "diagram overview", "active_nodes": [], "active_edges": []}]
    return [render_frame(plan, f) for f in frames]


def save_gif(frames: List[Image.Image], out_path: Path) -> None:
    if not frames:
        raise ValueError("No frames generated.")
    frames[0].save(
        out_path,
        save_all=True,
        append_images=frames[1:],
        duration=FRAME_DURATION_MS,
        loop=LOOP,
        optimize=False,
    )


# =========================
# ONE GIF JOB
# =========================
def process_one_gif(topic_dir: Path, animation_type: str) -> None:
    context_path = topic_dir / "context.txt"
    if not context_path.exists():
        raise FileNotFoundError(f"Missing context.txt in {topic_dir}")

    parsed = parse_context(read_text(context_path))
    topic = parsed["topic"] or topic_dir.name
    context = parsed["context"]
    scenarios = parsed["scenarios"]

    plan = generate_plan(topic, context, scenarios, animation_type)

    plan_path = topic_dir / f"{animation_type}_diagram_plan.json"
    gif_path = topic_dir / f"{animation_type}.gif"

    write_json(plan_path, plan)
    frames = plan_to_frames(plan)
    save_gif(frames, gif_path)


# =========================
# MAIN LOOP
# =========================
def print_summary(progress: dict):
    total = len(progress["items"])
    done = sum(1 for i in progress["items"] if i["status"] == "done")
    failed = sum(1 for i in progress["items"] if i["status"] == "failed")
    pending = sum(1 for i in progress["items"] if i["status"] == "pending")

    print("\n" + "=" * 80)
    print("CURRENT STATUS")
    print(f"Total GIF jobs : {total}")
    print(f"Done           : {done}")
    print(f"Failed         : {failed}")
    print(f"Pending        : {pending}")


def main():
    topic_dirs = {p.name: p for p in list_topic_dirs(ROOT_DIR)}
    progress = ensure_progress(ROOT_DIR)

    print(f"Found {len(topic_dirs)} topic folders.")
    print(f"Total GIF jobs to process: {len(progress['items'])}")

    while True:
        item = find_next_pending(progress)
        if item is None:
            print_summary(progress)
            print("\nALL GIF JOBS COMPLETED.")
            break

        topic_folder = item["topic_folder"]
        animation_type = item["animation_type"]

        print("\n" + "-" * 80)
        print(f"Processing topic={topic_folder} | animation={animation_type}")

        if topic_folder not in topic_dirs:
            err = f"Missing topic folder: {topic_folder}"
            print(f"[ERROR] {err}")
            mark_status(progress, topic_folder, animation_type, "failed", err)
            continue

        try:
            process_one_gif(topic_dirs[topic_folder], animation_type)
            mark_status(progress, topic_folder, animation_type, "done")
            print(f"[OK] {topic_folder}/{animation_type}.gif")
        except Exception as e:
            err = str(e)
            print(f"[ERROR] {topic_folder}/{animation_type}: {err}")
            traceback.print_exc()
            mark_status(progress, topic_folder, animation_type, "failed", err)

        time.sleep(0.8)
        progress = load_json(PROGRESS_FILE, progress)
        print_summary(progress)


if __name__ == "__main__":
    main()