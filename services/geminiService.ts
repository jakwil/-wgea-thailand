import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { WGEARecord } from "../types";

export interface AttachmentData {
  mimeType: string;
  data: string; // Base64
  name?: string;
}

export interface GeminiResult {
  text: string;
  sources?: { uri: string; title: string }[];
}

export const getGeminiResponse = async (
  prompt: string, 
  records: WGEARecord[],
  language: 'TH' | 'EN',
  attachment?: AttachmentData,
  trainingDocUrl?: string
): Promise<GeminiResult> => {
  try {
    // สร้าง Instance ภายในฟังก์ชันเพื่อให้มั่นใจว่าได้ค่า API_KEY ล่าสุด
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      throw new Error("API_KEY_MISSING");
    }

    const ai = new GoogleGenAI({ apiKey });
    
    const recordsContext = records.map(r => 
      `- ${r.department}: ${r.description} (งบประมาณ: ${r.amount.toLocaleString()} บาท, สถานะ: ${r.status})`
    ).join('\n');
    
    const docContext = trainingDocUrl ? `\n[Reference] ข้อมูลอ้างอิง: ${trainingDocUrl}` : '';

    const systemInstruction = `
      คุณคือ "WGEA Info Assistant" ผู้ช่วยอัจฉริยะสังกัดสำนักงานการตรวจเงินแผ่นดิน (สตง.) 
      ดูแลข้อมูลการตรวจสอบสิ่งแวดล้อม (INTOSAI WGEA)
      
      กฎการตอบ:
      1. ใช้ภาษาไทยเป็นหลัก (หรืออังกฤษตามภาษาที่ได้รับ) ในระดับทางการ
      2. ใช้ข้อมูลโครงการและเอกสารอ้างอิงที่ให้มาในการตอบ
      3. หากเป็นเรื่องข่าวสารใหม่ๆ ให้ใช้ Google Search เพื่อความแม่นยำ
      4. ตอบสั้น กระชับ ได้ใจความ
      
      บริบท:
      ${recordsContext}
      ${docContext}
    `;

    let contents: any = prompt;
    if (attachment) {
      contents = {
        parts: [
          { text: prompt || "วิเคราะห์ภาพนี้ในบริบทของการตรวจสอบ" },
          { inlineData: { mimeType: attachment.mimeType, data: attachment.data } }
        ]
      };
    }

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents,
      config: {
        systemInstruction,
        temperature: 0.2,
        tools: [{ googleSearch: {} }]
      },
    });

    const text = response.text || (language === 'TH' ? 'ไม่พบคำตอบ' : 'No answer found.');
    
    const sources: { uri: string; title: string }[] = [];
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    if (chunks) {
      chunks.forEach((chunk: any) => {
        if (chunk.web) sources.push({ uri: chunk.web.uri, title: chunk.web.title });
      });
    }

    return { text, sources: sources.length > 0 ? sources : undefined };
  } catch (error: any) {
    console.error("Gemini Error:", error);
    if (error.message === "API_KEY_MISSING") {
      return { text: language === 'TH' ? "ไม่พบ API Key ในระบบ" : "API Key is missing in system." };
    }
    return { text: language === 'TH' ? "การเชื่อมต่อขัดข้อง (กรุณาตรวจสอบการ Deploy บน Vercel)" : "Connection failed (Please check Vercel deployment)." };
  }
};

export const analyzeAuditData = async (
  records: WGEARecord[],
  language: 'TH' | 'EN'
): Promise<string> => {
  try {
    const apiKey = process.env.API_KEY;
    if (!apiKey) return "API Key missing";
    
    const ai = new GoogleGenAI({ apiKey });
    const recordsContext = records.map(r => `- ${r.department}: ${r.description} (${r.amount} THB)`).join('\n');
    const prompt = `สรุปภาพรวมงบประมาณและการตรวจสอบนี้: ${recordsContext}`;

    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: prompt,
      config: { temperature: 0.1 },
    });

    return response.text || "Failed to analyze";
  } catch (error) {
    return "Analysis error";
  }
};