import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import {
  Item, ItemType, KimonoKind, ObiKind, Season, Formality, Pattern, TpoTag, Material,
  CoordinationRequest, SuggestCoordinationResponse, CoordinationCandidate
} from '../types';

// Helper to get a random enum value for mock data
const getRandomEnum = <T,>(anEnum: T): T[keyof T] => {
  const enumValues = Object.values(anEnum as any) as T[keyof T][];
  const randomIndex = Math.floor(Math.random() * enumValues.length);
  return enumValues[randomIndex];
};

// Helper function to convert a File object to a GoogleGenAI.Part object.
async function fileToGenerativePart(file: File) {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(file);
  });
  return {
    inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
  };
}

const enumToString = (e: object) => Object.values(e);

// Function to analyze an item image using the Gemini API
export const analyzeItem = async (image: File, hint: string): Promise<Partial<Item>> => {
  if (!process.env.API_KEY) {
    throw new Error("API_KEY is not configured.");
  }
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const imagePart = await fileToGenerativePart(image);
  const prompt = `この画像を着物関連アイテムとして分析し、指定されたJSON形式でプロパティを抽出してください。
ユーザーからのヒント: "${hint || 'なし'}"
特に'type'は最も適切なものを選択してください。不明な点は出来る限り推測してください。名前は画像から想起される創造的な名前をつけてください。`;

  const responseSchema = {
      type: Type.OBJECT,
      properties: {
          name: { type: Type.STRING, description: "アイテムの創造的な名称 (例: 夕暮れ時の藤の花柄の訪問着)" },
          type: { type: Type.STRING, enum: enumToString(ItemType), description: "アイテムの種類" },
          colors: {
              type: Type.OBJECT,
              properties: {
                  primary: { type: Type.STRING, description: "アイテムの主要な色の名前 (例: 薄紫色)" },
                  secondary: { type: Type.ARRAY, items: { type: Type.STRING }, description: "アイテムの副次的な色の名前の配列 (例: ['白色', '金色'])" }
              },
              required: ['primary', 'secondary']
          },
          pattern: { type: Type.STRING, enum: enumToString(Pattern), description: "柄の種類" },
          material: { type: Type.STRING, enum: ['正絹' , '麻' , '綿' , '化繊' , '混'], description: "素材" },
          season: { type: Type.STRING, enum: enumToString(Season), description: "着用に最適な季節" },
          formality: { type: Type.STRING, enum: enumToString(Formality), description: "アイテムの格" },
          use_tags: { type: Type.ARRAY, items: { type: Type.STRING, enum: enumToString(TpoTag) }, description: "推奨される利用シーン(TPO)タグの配列" },
          kimono_kind: { type: Type.STRING, enum: enumToString(KimonoKind), description: "着物の場合、その種類" },
          obi_kind: { type: Type.STRING, enum: enumToString(ObiKind), description: "帯の場合、その種類" },
      },
      required: ['name', 'type', 'colors', 'pattern', 'material', 'season', 'formality', 'use_tags']
  };

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: { parts: [imagePart, { text: prompt }] },
        config: {
            responseMimeType: "application/json",
            responseSchema: responseSchema,
        }
    });

    const resultJson = response.text;
    const analyzedData = JSON.parse(resultJson);

    const finalItem: Partial<Item> = {
        ...analyzedData,
        id: crypto.randomUUID(),
        images: [URL.createObjectURL(image)],
    };

    console.log("Gemini analysis result:", finalItem);
    return finalItem;

  } catch (e) {
      console.error("Error analyzing item with Gemini:", e);
      throw new Error("AIによる解析に失敗しました。画像を変えるか、時間をおいて再度お試しください。");
  }
};


// Mock function to simulate Gemini suggesting coordinations
export const suggestCoordination = async (
  request: CoordinationRequest,
  inventory: Item[]
): Promise<SuggestCoordinationResponse> => {
  console.log("Simulating Gemini coordination suggestion with request:", request, "and inventory size:", inventory.length);
  await new Promise(resolve => setTimeout(resolve, 2000));

  const candidates: CoordinationCandidate[] = [];
  const requiredTypes: ItemType[] = [ItemType.Kimono, ItemType.Obi, ItemType.Obijime, ItemType.Obiage];

  for (let i = 0; i < 3; i++) {
    const items: { [key: string]: string } = {};
    let score = 95 - i * 10;
    
    const shuffledInventory = [...inventory].sort(() => Math.random() - 0.5);

    requiredTypes.forEach(type => {
        const found = shuffledInventory.find(item => item.type === type && !Object.values(items).includes(item.id));
        if (found) {
            items[type] = found.id;
        }
    });

    // Ensure we have a base set
    if (Object.keys(items).length < 2) continue;

    candidates.push({
      score: score,
      items: items,
      reasons: ["格の整合性が高いです", "季節感が一致しています", "色の調和が取れています (類似色コーデ)"],
      conflicts: i === 2 ? ["帯揚げが少しカジュアルかもしれません"] : ["—"],
      alternatives: [
        { replace: 'obijime' as const, with: inventory.find(item => item.type === ItemType.Obijime && item.id !== items.obijime)?.id || "" }
      ].filter(alt => alt.with),
    });
  }

  const response: SuggestCoordinationResponse = {
    candidates,
    explanations: {
      rules_checked: ["格整合", "季節整合", "色相・トーン調和", "柄バランス"],
      notes: "主役の着物を引き立てる、落ち着いた小物を選定しました。",
    },
  };
  
  console.log("Simulated suggestion result:", response);
  return response;
};