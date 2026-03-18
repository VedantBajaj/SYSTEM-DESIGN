import os
import re
import json
import time
import shutil
import subprocess
from pathlib import Path

import requests


# ============================================================
# CONFIG
# ============================================================
ROOT_FOLDER = r"D:/system_design/NEWTRY/qwen_gifs"
LM_STUDIO_API_URL = "http://127.0.0.1:1234/v1/chat/completions"
MODEL_NAME = "qwen2.5-coder-7b-instruct"   # change if needed

CONTEXT_FILE_CANDIDATES = [
    "context.txt",
    "context.md",
    "topic_context.txt",
    "context.json"
]

TEMPERATURE = 0.35
MAX_TOKENS = 2200
TIMEOUT_SECONDS = 180
RETRIES_PER_DIAGRAM = 3

RENDER_PNG = True
MMDC_COMMAND = "mmdc"

SLEEP_BETWEEN_DIAGRAMS = 2
SLEEP_BETWEEN_TOPICS = 4

FORCE_REGENERATE_EXISTING = False
ONLY_PROCESS_TOPICS = []   # Example: ["Load_Balancer", "Caching"]
SKIP_TOPICS = []           # Example: ["CAP_Theorem"]

ROOT_PROGRESS_FILE = "batch_progress.json"


# ============================================================
# HELPERS
# ============================================================
def find_context_file(topic_folder: Path) -> Path | None:
    for name in CONTEXT_FILE_CANDIDATES:
        candidate = topic_folder / name
        if candidate.exists():
            return candidate
    return None


def read_text_file(file_path: Path) -> str:
    return file_path.read_text(encoding="utf-8", errors="ignore").strip()


def read_context_any_format(file_path: Path) -> str:
    if file_path.suffix.lower() != ".json":
        return read_text_file(file_path)

    try:
        data = json.loads(read_text_file(file_path))
        if isinstance(data, dict):
            parts = []
            for key, value in data.items():
                if isinstance(value, (dict, list)):
                    value = json.dumps(value, ensure_ascii=False, indent=2)
                parts.append(f"{key}:\n{value}")
            return "\n\n".join(parts).strip()
        if isinstance(data, list):
            return json.dumps(data, ensure_ascii=False, indent=2)
        return str(data).strip()
    except Exception:
        return read_text_file(file_path)


def sanitize_mermaid(raw: str) -> str:
    raw = raw.strip()

    fenced = re.search(r"```mermaid\s*(.*?)```", raw, flags=re.DOTALL | re.IGNORECASE)
    if fenced:
        return fenced.group(1).strip()

    fenced_any = re.search(r"```(.*?)```", raw, flags=re.DOTALL)
    if fenced_any:
        return fenced_any.group(1).strip()

    return raw.strip()


def is_valid_mermaid(mermaid_text: str) -> bool:
    if not mermaid_text:
        return False

    lines = [line.strip() for line in mermaid_text.splitlines() if line.strip()]
    if len(lines) < 2:
        return False

    first_line = lines[0]
    valid_starts = (
        "graph ",
        "flowchart ",
        "sequenceDiagram",
        "classDiagram",
        "stateDiagram",
        "erDiagram",
        "journey",
        "mindmap",
        "timeline",
    )
    return first_line.startswith(valid_starts)


def save_text(path: Path, content: str):
    path.write_text(content, encoding="utf-8")


def load_json(path: Path, default):
    if not path.exists():
        return default
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        return default


def save_json(path: Path, data):
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False), encoding="utf-8")


def render_mermaid_to_png(mmd_file: Path, png_file: Path) -> tuple[bool, str]:
    if shutil.which(MMDC_COMMAND) is None:
        return False, f"'{MMDC_COMMAND}' not found in PATH"

    cmd = [
        MMDC_COMMAND,
        "-i", str(mmd_file),
        "-o", str(png_file),
        "-b", "white",
        "-t", "default"
    ]

    try:
        result = subprocess.run(
            cmd,
            capture_output=True,
            text=True,
            check=False
        )
        if result.returncode == 0:
            return True, "Rendered successfully"
        return False, (result.stderr or result.stdout or "Unknown mmdc error").strip()
    except Exception as e:
        return False, str(e)


def call_lm_studio(system_prompt: str, user_prompt: str) -> str:
    payload = {
        "model": MODEL_NAME,
        "temperature": TEMPERATURE,
        "max_tokens": MAX_TOKENS,
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
    }

    response = requests.post(
        LM_STUDIO_API_URL,
        headers={"Content-Type": "application/json"},
        json=payload,
        timeout=TIMEOUT_SECONDS,
    )
    response.raise_for_status()
    data = response.json()
    return data["choices"][0]["message"]["content"]


def build_prompt(topic_name: str, context_text: str, diagram_kind: str) -> tuple[str, str]:
    system_prompt = """
You are an expert system design educator and Mermaid diagram generator.

You must return ONLY Mermaid diagram code.
Do not add explanations.
Do not add markdown fences.
Do not add notes, bullets, or headings.
Do not repeat a generic diagram.

Rules:
1. Output valid Mermaid only.
2. Use concise node labels.
3. Make diagrams visually clear, simple, and highly educational.
4. Prefer flowchart LR or graph LR unless another format is clearly better.
5. Keep the diagrams focused and minimal. Do not draw massive end-to-end architectures if they are not needed. Limit to 4-8 core nodes.
6. Avoid long paragraphs inside nodes.
7. Make each diagram perfectly match its specific scenario or explanation without extra bloat.
8. Return only the Mermaid code.
""".strip()

    instructions = {
        "front_page": """
Create a simple, high-level, attractive front-page system design diagram.
This is a basic introduction. Show only the 3-5 core building blocks for this specific topic.
Keep it extremely clean and easy to read.
""".strip(),

        "explanation": """
Create a simple teaching diagram that explains the core concept of this topic.
Show the step-by-step flow clearly with minimal nodes.
Focus only on the mechanism being explained.
""".strip(),

        "scenario_1": """
Create a simple diagram illustrating the first scenario.
Show ONLY the components involved in the problem and solution for this specific scenario.
Do not include unnecessary parts of a full architecture.
""".strip(),

        "scenario_2": """
Create a simple diagram illustrating the second scenario (scale/performance).
Highlight the bottleneck or scaling solution with just the relevant nodes.
Keep the number of components low to emphasize the core issue.
""".strip(),

        "scenario_3": """
Create a simple diagram illustrating the third scenario (reliability/failure).
Show the failure path and the recovery/reliability mechanism (like failover or fallback).
Keep it focused and minimal.
""".strip(),
    }

    user_prompt = f"""
TOPIC:
{topic_name}

TOPIC CONTEXT:
{context_text}

DIAGRAM TYPE:
{diagram_kind}

TASK:
{instructions[diagram_kind]}

IMPORTANT:
- The diagram must be specifically about this topic.
- Do not create a generic repeated architecture.
- Keep it directly useful for a system design learning website.
- Return only Mermaid code.
""".strip()

    return system_prompt, user_prompt


def generate_one_diagram(topic_name: str, context_text: str, diagram_kind: str) -> tuple[bool, str, str]:
    last_error = "Unknown error"

    for attempt in range(1, RETRIES_PER_DIAGRAM + 1):
        try:
            system_prompt, user_prompt = build_prompt(topic_name, context_text, diagram_kind)
            raw_output = call_lm_studio(system_prompt, user_prompt)
            mermaid_code = sanitize_mermaid(raw_output)

            if is_valid_mermaid(mermaid_code):
                return True, mermaid_code, f"Success on attempt {attempt}"

            last_error = f"Invalid Mermaid output on attempt {attempt}"
        except Exception as e:
            last_error = str(e)

        time.sleep(1)

    return False, "", f"Failed after {RETRIES_PER_DIAGRAM} attempts. Last error: {last_error}"


def diagram_targets():
    return [
        ("front_page", "front_page.mmd", "front_page.png"),
        ("explanation", "explanation.mmd", "explanation.png"),
        ("scenario_1", "scenario_1.mmd", "scenario_1.png"),
        ("scenario_2", "scenario_2.mmd", "scenario_2.png"),
        ("scenario_3", "scenario_3.mmd", "scenario_3.png"),
    ]


def topic_is_complete(topic_folder: Path) -> bool:
    for _, mmd_name, png_name in diagram_targets():
        mmd_ok = (topic_folder / mmd_name).exists()
        png_ok = True if not RENDER_PNG else (topic_folder / png_name).exists()
        if not (mmd_ok and png_ok):
            return False
    return True


def get_topic_folders(root: Path):
    folders = [p for p in root.iterdir() if p.is_dir()]
    folders.sort(key=lambda p: p.name.lower())

    if ONLY_PROCESS_TOPICS:
        wanted = set(ONLY_PROCESS_TOPICS)
        folders = [p for p in folders if p.name in wanted]

    if SKIP_TOPICS:
        skipped = set(SKIP_TOPICS)
        folders = [p for p in folders if p.name not in skipped]

    return folders


def update_root_progress(root: Path, topic_name: str, status: str, extra: dict | None = None):
    progress_path = root / ROOT_PROGRESS_FILE
    progress = load_json(progress_path, {"topics": {}})

    if topic_name not in progress["topics"]:
        progress["topics"][topic_name] = {}

    progress["topics"][topic_name]["status"] = status
    progress["topics"][topic_name]["updated_at_epoch"] = int(time.time())

    if extra:
        for k, v in extra.items():
            progress["topics"][topic_name][k] = v

    save_json(progress_path, progress)


def process_topic(topic_folder: Path):
    topic_name = topic_folder.name
    print(f"\n{'=' * 70}")
    print(f"[TOPIC] {topic_name}")
    print(f"{'=' * 70}")

    context_file = find_context_file(topic_folder)
    if context_file is None:
        msg = f"No context file found. Expected one of {CONTEXT_FILE_CANDIDATES}"
        print(f"[ERROR] {msg}")
        update_root_progress(topic_folder.parent, topic_name, "failed_no_context", {"error": msg})
        return

    context_text = read_context_any_format(context_file)
    if not context_text.strip():
        msg = f"Context file is empty: {context_file.name}"
        print(f"[ERROR] {msg}")
        update_root_progress(topic_folder.parent, topic_name, "failed_empty_context", {"error": msg})
        return

    topic_log_path = topic_folder / "generation_log.json"
    topic_log = load_json(topic_log_path, {
        "topic_name": topic_name,
        "context_file": str(context_file),
        "model": MODEL_NAME,
        "api_url": LM_STUDIO_API_URL,
        "diagrams": {}
    })

    if topic_is_complete(topic_folder) and not FORCE_REGENERATE_EXISTING:
        print("[SKIP] Topic already complete.")
        update_root_progress(topic_folder.parent, topic_name, "completed")
        return

    update_root_progress(topic_folder.parent, topic_name, "in_progress")

    for diagram_kind, mmd_name, png_name in diagram_targets():
        mmd_path = topic_folder / mmd_name
        png_path = topic_folder / png_name

        mmd_exists = mmd_path.exists()
        png_exists = png_path.exists() if RENDER_PNG else True

        if not FORCE_REGENERATE_EXISTING and mmd_exists and png_exists:
            print(f"[SKIP] {diagram_kind} already exists.")
            topic_log["diagrams"][diagram_kind] = {
                "generation_success": True,
                "generation_message": "Skipped because files already exist",
                "render_success": True if RENDER_PNG else None,
                "render_message": "Skipped because files already exist" if RENDER_PNG else None,
                "mmd_file": mmd_name,
                "png_file": png_name,
            }
            save_json(topic_log_path, topic_log)
            continue

        print(f"[INFO] Generating {diagram_kind} ...")
        success, mermaid_code, message = generate_one_diagram(topic_name, context_text, diagram_kind)

        entry = {
            "generation_success": success,
            "generation_message": message,
            "render_success": None,
            "render_message": None,
            "mmd_file": mmd_name,
            "png_file": png_name,
        }

        if not success:
            print(f"[ERROR] {diagram_kind}: {message}")
            topic_log["diagrams"][diagram_kind] = entry
            save_json(topic_log_path, topic_log)
            time.sleep(SLEEP_BETWEEN_DIAGRAMS)
            continue

        save_text(mmd_path, mermaid_code)
        print(f"[OK] Saved {mmd_name}")

        if RENDER_PNG:
            render_success, render_message = render_mermaid_to_png(mmd_path, png_path)
            entry["render_success"] = render_success
            entry["render_message"] = render_message

            if render_success:
                print(f"[OK] Rendered {png_name}")
            else:
                print(f"[WARN] Render failed for {png_name}: {render_message}")

        topic_log["diagrams"][diagram_kind] = entry
        save_json(topic_log_path, topic_log)
        time.sleep(SLEEP_BETWEEN_DIAGRAMS)

    if topic_is_complete(topic_folder):
        print("[DONE] Topic completed successfully.")
        update_root_progress(topic_folder.parent, topic_name, "completed")
    else:
        print("[PARTIAL] Topic finished with missing outputs.")
        update_root_progress(topic_folder.parent, topic_name, "partial")


def main():
    root = Path(ROOT_FOLDER)

    if not root.exists() or not root.is_dir():
        print(f"[FATAL] Root folder not found: {root}")
        return

    if RENDER_PNG and shutil.which(MMDC_COMMAND) is None:
        print(f"[WARN] '{MMDC_COMMAND}' not found in PATH.")
        print("[WARN] .mmd files can still be generated, but PNG rendering will fail.")

    topic_folders = get_topic_folders(root)
    if not topic_folders:
        print("[INFO] No topic folders found.")
        return

    print(f"[INFO] Root folder: {root.resolve()}")
    print(f"[INFO] Topics found: {len(topic_folders)}")
    print(f"[INFO] Model: {MODEL_NAME}")
    print(f"[INFO] Force regenerate existing: {FORCE_REGENERATE_EXISTING}")
    print(f"[INFO] Render PNG: {RENDER_PNG}")

    for idx, topic_folder in enumerate(topic_folders, start=1):
        print(f"\n##### [{idx}/{len(topic_folders)}] #####")
        try:
            process_topic(topic_folder)
        except KeyboardInterrupt:
            print("\n[STOPPED] Interrupted by user.")
            break
        except Exception as e:
            print(f"[ERROR] Unexpected error for topic '{topic_folder.name}': {e}")
            update_root_progress(root, topic_folder.name, "failed_exception", {"error": str(e)})

        time.sleep(SLEEP_BETWEEN_TOPICS)

    print("\n[ALL DONE] Batch run finished.")


if __name__ == "__main__":
    main()