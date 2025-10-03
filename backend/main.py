from fastapi import FastAPI, UploadFile, File, HTTPException, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, field_validator
from typing import List, Optional
from io import BytesIO
import pdfplumber
import os
import csv
import math

try:
    import google.generativeai as genai
except Exception:
    genai = None

app = FastAPI(title="HMPI Calculator API")

# CORS (adjust origins as needed)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Development: allow all origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


class MetalItem(BaseModel):
    metal: str
    Mi: float
    Si: float

    @field_validator("Mi", "Si")
    @classmethod
    def non_negative(cls, v: float):
        if v is None or math.isnan(v):
            raise ValueError("Value must be a number")
        if v < 0:
            raise ValueError("Value must be non-negative")
        return v


class HMPIResponse(BaseModel):
    HMPI: float
    status: str
    details: List[dict]
    fake_data: bool = False


# ----------------- Core Logic -----------------

def classify_status(hmpi: float) -> str:
    if hmpi < 15:
        return "Safe"
    if 15 <= hmpi <= 30:
        return "Cautionary"
    return "Unsafe"

def compute_hmpi(rows: List[dict]) -> HMPIResponse:
    # Validate and clean rows
    cleaned: List[dict] = []
    seen_metals = set()
    for r in rows:
        metal = str(r.get("metal", "")).strip()
        try:
            Mi = float(r.get("Mi"))
            Si = float(r.get("Si"))
        except Exception:
            continue
        if not metal or math.isnan(Mi) or math.isnan(Si):
            continue
        if Mi < 0 or Si <= 0:
            continue
        if metal.lower() in seen_metals:
            continue
        seen_metals.add(metal.lower())
        cleaned.append({"metal": metal, "Mi": Mi, "Si": Si})

    if not cleaned:
        raise HTTPException(status_code=400, detail="No valid rows after cleaning")

    # Optional anomaly flag (simple heuristic fallback)
    fake_flag = False
    try:
        # Try IsolationForest if available
        from sklearn.ensemble import IsolationForest  # type: ignore
        import numpy as np  # type: ignore
        Mi_vals = np.array([c["Mi"] for c in cleaned], dtype=float)
        ratios = np.array([c["Mi"] / c["Si"] for c in cleaned], dtype=float)
        feats = np.vstack([Mi_vals, ratios]).T
        iso = IsolationForest(random_state=42, contamination=0.1)
        preds = iso.fit_predict(feats)
        fake_flag = (preds == -1).any()
    except Exception:
        # Heuristic: absurd Mi/Si ratio > 10^6 or Mi>1e6
        for c in cleaned:
            ratio = c["Mi"] / c["Si"]
            if ratio > 1e6 or c["Mi"] > 1e6:
                fake_flag = True
                break

    # HMPI calculation
    details: List[dict] = []
    numerator = 0.0
    denominator = 0.0
    for c in cleaned:
        Qi = (c["Mi"] / c["Si"]) * 100.0
        Wi = 1.0 / c["Si"]
        numerator += Wi * Qi
        denominator += Wi
        details.append({
            "metal": c["metal"],
            "Mi": c["Mi"],
            "Si": c["Si"],
            "Qi": Qi,
            "Wi": Wi,
        })

    hmpi = round(numerator / denominator, 2) if denominator != 0 else 0.0
    return HMPIResponse(HMPI=hmpi, status=classify_status(hmpi), details=details, fake_data=bool(fake_flag))


def parse_csv_bytes(content: bytes) -> List[dict]:
    text = content.decode(errors="ignore")
    # try comma, then semicolon
    for delim in [",", ";", "\t"]:
        try:
            reader = csv.DictReader(text.splitlines(), delimiter=delim)
            rows = []
            for r in reader:
                if not r:
                    continue
                # normalize keys
                norm = { (k or "").strip().lower(): (v or "").strip() for k, v in r.items() }
                # expanded header aliases
                def pick(d: dict, keys: list[str]):
                    for kk in keys:
                        if kk in d and d[kk] != "":
                            return d[kk]
                    return None

                metal_aliases = [
                    "metal", "metals", "parameter", "contaminant", "analyte", "element", "name"
                ]
                mi_aliases = [
                    "mi", "measured", "measured_i", "m_i", "concentration", "value", "result", "observed", "reading"
                ]
                si_aliases = [
                    "si", "standard", "standard_i", "s_i", "limit", "threshold", "guideline", "permissible", "who_limit", "bis_limit"
                ]

                metal = pick(norm, metal_aliases) or ""
                mi = pick(norm, mi_aliases)
                si = pick(norm, si_aliases)

                if metal is None or mi is None or si is None:
                    # skip this record, try next
                    continue
                rows.append({"metal": metal, "Mi": mi, "Si": si})
            if rows:
                return rows
        except Exception:
            continue
    # Heuristic fallback: attempt to infer columns if headers didn't match
    try:
        reader = csv.DictReader(text.splitlines())
        sample = None
        for r in reader:
            if r:
                sample = { (k or "").strip().lower(): (v or "").strip() for k, v in r.items() }
                break
        if sample:
            # choose one text-like column for metal and two numeric-like for Mi/Si
            keys = list(sample.keys())
            # detect numeric fields in the sample row
            numeric_keys = []
            for k in keys:
                try:
                    float(sample[k].replace(",", ""))
                    numeric_keys.append(k)
                except Exception:
                    pass
            text_keys = [k for k in keys if k not in numeric_keys]
            if text_keys and len(numeric_keys) >= 2:
                metal_key = text_keys[0]
                mi_key, si_key = numeric_keys[0], numeric_keys[1]
                # rebuild all rows using these inferred keys
                reader2 = csv.DictReader(text.splitlines())
                out: List[dict] = []
                for r in reader2:
                    if not r:
                        continue
                    rr = { (k or "").strip().lower(): (v or "").strip() for k, v in r.items() }
                    m = rr.get(metal_key, "").strip()
                    mi = rr.get(mi_key, "").strip()
                    si = rr.get(si_key, "").strip()
                    if m and mi and si:
                        out.append({"metal": m, "Mi": mi, "Si": si})
                if out:
                    return out
    except Exception:
        pass

    # Final fallback: try parsing without headers using csv.reader
    try:
        for delim in [",", ";", "\t"]:
            out: List[dict] = []
            rdr = csv.reader(text.splitlines(), delimiter=delim)
            for row in rdr:
                if not row or len(row) < 3:
                    continue
                # Clean cells
                cells = [str(c or "").strip() for c in row]
                # Identify numeric columns
                numeric_idx: List[int] = []
                for i, c in enumerate(cells):
                    try:
                        float(c.replace(",", ""))
                        numeric_idx.append(i)
                    except Exception:
                        pass
                text_idx = [i for i in range(len(cells)) if i not in numeric_idx]
                if text_idx and len(numeric_idx) >= 2:
                    m = cells[text_idx[0]]
                    mi = cells[numeric_idx[0]]
                    si = cells[numeric_idx[1]]
                    if m and mi and si:
                        out.append({"metal": m, "Mi": mi, "Si": si})
            if out:
                return out
    except Exception:
        pass

    raise HTTPException(status_code=400, detail="Failed to parse CSV")


def extract_pdf_tables(pdf_bytes: bytes) -> List[dict]:
    rows: List[dict] = []
    with pdfplumber.open(BytesIO(pdf_bytes)) as pdf:
        for page in pdf.pages:
            tables = page.extract_tables() or []
            for table in tables:
                for r in table:
                    if not r or len(r) < 3:
                        continue
                    # heuristic: find cells that look like metal, Mi, Si
                    metal = str(r[0]).strip() if r[0] is not None else ""
                    try:
                        mi = float(str(r[1]).strip()) if len(r) > 1 else math.nan
                        si = float(str(r[2]).strip()) if len(r) > 2 else math.nan
                    except Exception:
                        mi = math.nan
                        si = math.nan
                    if metal and not math.isnan(mi) and not math.isnan(si):
                        rows.append({"metal": metal, "Mi": mi, "Si": si})
    if not rows:
        raise HTTPException(status_code=400, detail="No valid table data found in PDF")
    return rows


def ocr_image_to_rows(image_bytes: bytes) -> List[dict]:
    api_key = os.getenv("GEMINI_API_KEY")
    if not genai or not api_key:
        # fallback heuristic: not available
        raise HTTPException(status_code=400, detail="OCR unavailable: configure GEMINI_API_KEY")
    genai.configure(api_key=api_key)
    model = genai.GenerativeModel("gemini-1.5-flash")
    try:
        prompt = (
            "Extract a JSON array of objects with keys: metal, Mi, Si from this lab result image. "
            "Ensure numbers are parsed as decimals."
        )
        img_part = {"mime_type": "image/png", "data": image_bytes}
        resp = model.generate_content([prompt, img_part])
        text = resp.text or ""
        # attempt to parse JSON from text
        import json, re
        match = re.search(r"\[\s*{.*?}\s*\]", text, flags=re.S)
        if not match:
            raise ValueError("No JSON array found")
        data = json.loads(match.group(0))
        rows: List[dict] = []
        for item in data:
            metal = str(item.get("metal", "")).strip()
            try:
                mi = float(item.get("Mi"))
                si = float(item.get("Si"))
            except Exception:
                continue
            if metal:
                rows.append({"metal": metal, "Mi": float(mi), "Si": float(si)})
        if not rows:
            raise ValueError("No valid rows after OCR parse")
        return rows
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"OCR failed: {e}")


# ----------------- Endpoints -----------------

@app.post("/upload_csv", response_model=HMPIResponse)
async def upload_csv(file: UploadFile = File(...)):
    content = await file.read()
    rows = parse_csv_bytes(content)
    return compute_hmpi(rows)


@app.post("/upload_pdf", response_model=HMPIResponse)
async def upload_pdf(file: UploadFile = File(...)):
    content = await file.read()
    rows = extract_pdf_tables(content)
    return compute_hmpi(rows)


@app.post("/upload_photo", response_model=HMPIResponse)
async def upload_photo(file: UploadFile = File(...)):
    content = await file.read()
    rows = ocr_image_to_rows(content)
    return compute_hmpi(rows)


class FormInput(BaseModel):
    data: List[MetalItem]

@app.post("/form_input", response_model=HMPIResponse)
async def form_input(payload: FormInput):
    rows = [x.model_dump() for x in payload.data]
    return compute_hmpi(rows)


class CalcInput(BaseModel):
    data: List[MetalItem]

@app.post("/calculate_hmpi", response_model=HMPIResponse)
async def calculate_hmpi(payload: CalcInput):
    rows = [x.model_dump() for x in payload.data]
    return compute_hmpi(rows)


@app.get("/")
async def root():
    return {"message": "HMPI Calculator API running"}


if __name__ == "__main__":
    # Allow running: python3 main.py
    try:
        import uvicorn  # type: ignore
    except Exception:
        raise SystemExit("uvicorn is required to run the server directly. Install with: pip3 install uvicorn")
    # Start the server
    uvicorn.run(app, host="127.0.0.1", port=8000)
