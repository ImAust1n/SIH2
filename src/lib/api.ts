export type MetalItem = {
  metal: string;
  Mi: number;
  Si: number;
};

export type HMPIResponse = {
  HMPI: number;
  status: "Safe" | "Cautionary" | "Unsafe";
  details: Array<{ metal: string; Mi: number; Si: number; Qi: number; Wi: number }>;
  fake_data?: boolean;
};

const BASE_URL = import.meta.env.VITE_API_BASE || "http://localhost:8000";

export async function uploadCsv(file: File): Promise<HMPIResponse> {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch(`${BASE_URL}/upload_csv`, {
    method: "POST",
    body: form,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function uploadPdf(file: File): Promise<HMPIResponse> {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch(`${BASE_URL}/upload_pdf`, {
    method: "POST",
    body: form,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function uploadPhoto(file: File): Promise<HMPIResponse> {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch(`${BASE_URL}/upload_photo`, {
    method: "POST",
    body: form,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function formInput(data: MetalItem[]): Promise<HMPIResponse> {
  const res = await fetch(`${BASE_URL}/form_input`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ data }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function calculateHMPI(data: MetalItem[]): Promise<HMPIResponse> {
  const res = await fetch(`${BASE_URL}/calculate_hmpi`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ data }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}
