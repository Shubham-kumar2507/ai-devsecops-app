import os
import logging
import math
import json
from typing import Any

try:
    from datasets import Dataset
except ImportError:
    Dataset = None

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


def _load_dataset_from_path(dataset_path: str) -> Any:
    """Load a plain text or JSON lines file into a HuggingFace Dataset."""
    dataset_path = os.fspath(dataset_path) if dataset_path else dataset_path
    if not dataset_path or not os.path.isfile(dataset_path):
        logger.warning("Dataset path invalid or missing — using built-in demo dataset")
        return _demo_dataset()

    try:
        if Dataset is None:
            raise ImportError("The 'datasets' package is required to load a dataset")

        if dataset_path.lower().endswith((".jsonl", ".json")):
            records = []
            with open(dataset_path, "r", encoding="utf-8") as f:
                if dataset_path.lower().endswith(".jsonl"):
                    for line_number, line in enumerate(f, start=1):
                        line = line.strip()
                        if not line:
                            continue
                        try:
                            records.append(json.loads(line))
                        except json.JSONDecodeError as exc:
                            raise ValueError(
                                f"Invalid JSON on line {line_number} of {dataset_path}: {exc.msg}"
                            ) from exc
                else:
                    records = json.load(f)
                    if isinstance(records, dict):
                        records = [records]

            if not isinstance(records, list) or not records:
                raise ValueError("Dataset JSON must contain at least one object")
            if not all(isinstance(record, dict) for record in records):
                raise ValueError("Every dataset record must be a JSON object")
            records = [_normalize_dataset_record(record) for record in records]
            return Dataset.from_list(records)

        with open(dataset_path, "r", encoding="utf-8") as f:
            lines = [{"text": line.strip()} for line in f if line.strip()]
        return Dataset.from_list(lines) if lines else _demo_dataset()
    except (OSError, ValueError, json.JSONDecodeError, UnicodeDecodeError) as exc:
        logger.warning("Unable to load dataset %s: %s — using built-in demo dataset",
                       dataset_path, exc)
        return _demo_dataset()


def _normalize_dataset_record(record: dict) -> dict:
    """Ensure JSON dataset records have the text field required by SFTTrainer."""
    if "text" in record and isinstance(record["text"], str):
        return record

    if "instruction" in record and "response" in record:
        return {
            **record,
            "text": (
                f"### Instruction:\n{record['instruction']}\n\n"
                f"### Response:\n{record['response']}"
            ),
        }
    if "instruction" in record and "output" in record:
        return {
            **record,
            "text": (
                f"### Instruction:\n{record['instruction']}\n\n"
                f"### Response:\n{record['output']}"
            ),
        }
    if "prompt" in record and "completion" in record:
        return {
            **record,
            "text": f"{record['prompt']}\n\n{record['completion']}",
        }
    raise ValueError(
        "Dataset records must contain 'text', 'instruction' and 'response', "
        "'instruction' and 'output', or 'prompt' and 'completion'"
    )


def _demo_dataset() -> Any:
    """Tiny synthetic dataset used for demo / CI runs."""
    if Dataset is None:
        raise ImportError("The 'datasets' package is required to load a dataset")

    examples = [
        {"text": "### Instruction:\nWhat is Docker?\n\n### Response:\nDocker is a container platform that packages apps with their dependencies."},
        {"text": "### Instruction:\nWhat is a Dockerfile?\n\n### Response:\nA Dockerfile is a text file with instructions to build a Docker image."},
        {"text": "### Instruction:\nWhat is Docker Compose?\n\n### Response:\nDocker Compose lets you define and run multi-container apps with a YAML file."},
        {"text": "### Instruction:\nWhat is Jenkins?\n\n### Response:\nJenkins is an open-source automation server used for CI/CD pipelines."},
        {"text": "### Instruction:\nWhat is LoRA?\n\n### Response:\nLoRA is a parameter-efficient fine-tuning method that adds trainable low-rank matrices to model weights."},
    ]
    return Dataset.from_list(examples)


def run_training(job_id: str, dataset_path: str, epochs: int, lr: float, status_dict: dict):
    logger.info(f"[{job_id}] Starting training — epochs={epochs}, lr={lr}")
    status_dict.setdefault(job_id, {})
    status_dict[job_id].update({"status": "running", "progress": 0})

    try:
        if not isinstance(epochs, int) or isinstance(epochs, bool) or epochs <= 0:
            raise ValueError("epochs must be a positive integer")
        if not isinstance(lr, (int, float)) or isinstance(lr, bool):
            raise ValueError("lr must be a positive number")
        if not math.isfinite(float(lr)) or lr <= 0:
            raise ValueError("lr must be a positive finite number")

        from unsloth import FastLanguageModel
        from trl import SFTTrainer
        from transformers import TrainingArguments
        import torch

        # 1 ─ Load base model
        logger.info(f"[{job_id}] Loading model…")
        model, tokenizer = FastLanguageModel.from_pretrained(
            model_name="unsloth/gemma-3-270m-it-bnb-4bit",
            max_seq_length=2048,
            load_in_4bit=True,
        )

        # 2 ─ Attach LoRA adapters
        model = FastLanguageModel.get_peft_model(
            model,
            r=16,
            target_modules=["q_proj", "k_proj", "v_proj", "o_proj",
                             "gate_proj", "up_proj", "down_proj"],
            lora_alpha=16,
            lora_dropout=0,
            bias="none",
            use_gradient_checkpointing="unsloth",
            random_state=3407,
        )

        # 3 ─ Load dataset
        dataset = _load_dataset_from_path(dataset_path)
        logger.info(f"[{job_id}] Dataset loaded: {len(dataset)} examples")

        # 4 ─ Train
        data_dir = os.environ.get("DATA_DIR", "/data")
        output_dir = os.path.join(data_dir, "outputs", job_id)
        os.makedirs(output_dir, exist_ok=True)

        cuda_available = bool(torch.cuda.is_available())
        bf16_supported = (
            cuda_available
            and hasattr(torch.cuda, "is_bf16_supported")
            and bool(torch.cuda.is_bf16_supported())
        )
        bf16 = bf16_supported
        fp16 = bool(cuda_available and not bf16_supported)

        trainer = SFTTrainer(
            model=model,
            tokenizer=tokenizer,
            train_dataset=dataset,
            dataset_text_field="text",
            max_seq_length=2048,
            dataset_num_proc=1,
            packing=False,
            args=TrainingArguments(
                per_device_train_batch_size=1,
                gradient_accumulation_steps=4,
                warmup_steps=2,
                num_train_epochs=epochs,
                learning_rate=lr,
                fp16=fp16,
                bf16=bf16,
                logging_steps=1,
                optim="adamw_8bit",
                weight_decay=0.01,
                lr_scheduler_type="linear",
                seed=3407,
                output_dir=output_dir,
                report_to="none",
            ),
        )

        # Use a TrainerCallback to report progress without overriding trainer.log
        from transformers import TrainerCallback

        class ProgressCallback(TrainerCallback):
            def on_log(self, args, state, control, logs=None, **kwargs):
                # Update shared status dict with progress metrics
                total_steps = getattr(state, "total_steps", 0)
                progress = 0
                if total_steps:
                    progress = (state.global_step / total_steps) * 100
                status_dict[job_id]["progress"] = round(min(max(progress, 0), 100), 1)
                status_dict[job_id]["current_step"] = state.global_step
                return control

        # Register the callback and start training
        trainer.add_callback(ProgressCallback())
        trainer.train()

        # 5 ─ Save adapter
        model_path = os.path.join(data_dir, "models", f"{job_id}_lora")
        os.makedirs(model_path, exist_ok=True)
        model.save_pretrained(model_path)
        tokenizer.save_pretrained(model_path)

        status_dict[job_id].update({
            "status": "completed",
            "progress": 100,
            "model_path": model_path,
        })
        logger.info(f"[{job_id}] Completed — adapter saved to {model_path}")

    except Exception as e:
        logger.error(f"[{job_id}] Training failed: {e}", exc_info=True)
        status_dict[job_id]["status"] = "failed"
        status_dict[job_id]["error"] = str(e)
