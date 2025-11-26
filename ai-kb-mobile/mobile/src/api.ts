import axios from "axios";

const API_BASE = "http://192.168.1.153:8001";

export async function uploadText(text: string) {
  const res = await axios.post(`${API_BASE}/api/upload`, { text });
  return res.data;
}

export async function sendQuestion(question: string) {
  const res = await axios.post(`${API_BASE}/api/chat`, { question });
  return res.data;
}
