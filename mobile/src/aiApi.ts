
import axios from 'axios';
import { AI_URL } from './config';

export const aiApi = axios.create({
  baseURL: AI_URL,
  timeout: 60000,
  headers: {
    Accept: 'application/json',
  },
});

export interface AIPrediction {
  success: boolean;
  prediction: string;
  confidence: number;
  confidence_percent: number;
}

export async function predictImage(
  imageUri: string,
): Promise<AIPrediction> {
  const formData = new FormData();

  formData.append('file', {
    uri: imageUri,
    name: 'eggplant.jpg',
    type: 'image/jpeg',
  } as unknown as Blob);

  const response = await aiApi.post<AIPrediction>(
    '/predict',
    formData,
  );

  return response.data;
}
