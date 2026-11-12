<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;

class ScanAnalyzer
{
    /**
     * Ipadala ang litrato sa AI at ibalik ang resulta.
     * Kapag AI_MOCK=true, sample na resulta ang ibabalik.
     */
    public function analyze(UploadedFile $file): array
    {
        return config('services.ai.mock') ? $this->mock($file) : $this->remote($file);
    }

    private function remote(UploadedFile $file): array
    {
        $response = Http::timeout(30)
            ->attach('file', file_get_contents($file->getRealPath()), $file->getClientOriginalName())
            ->post(config('services.ai.url') . '/predict');

        $response->throw();

        return $this->normalize($response->json());
    }

    /**
     * Isalin ang sagot ng AI service sa kontratang inaasahan ng ScanController:
     * quality_ok, detections, severity, damage_percent, marked_image.
     * Tumatanggap ito ng classification-only na sagot (prediction + confidence)
     * at ng richer na sagot na may detections array.
     */
    private function normalize(array $payload): array
    {
        $detections = [];

        foreach ($payload['detections'] ?? [] as $detection) {
            if (! isset($detection['label'])) {
                continue;
            }

            $detections[] = [
                'label'      => $this->normalizeLabel($detection['label']),
                'confidence' => (float) ($detection['confidence'] ?? $payload['confidence'] ?? 0),
                'bbox'       => $detection['bbox'] ?? null,
            ];
        }

        // Classification-only ang model kung walang detections: isang label lang.
        if ($detections === [] && isset($payload['prediction'])) {
            $detections[] = [
                'label'      => $this->normalizeLabel($payload['prediction']),
                'confidence' => (float) ($payload['confidence'] ?? 0),
                'bbox'       => null,
            ];
        }

        return [
            'quality_ok'     => (bool) ($payload['quality_ok'] ?? true),
            'detections'     => $detections,
            'severity'       => $payload['severity'] ?? 'none',
            'damage_percent' => $payload['damage_percent'] ?? 0,
            // Base64 JPEG na may marka ng pinsala (wala kapag hindi nasukat ang dahon)
            'marked_image'   => $payload['marked_image'] ?? null,
        ];
    }

    /**
     * Gawing pareho sa `pests.name` ang label ng model
     * (hal. "other defect" -> other_defect, "fruitshootborer" -> fruit_shoot_borer).
     */
    private function normalizeLabel(string $label): string
    {
        $slug = trim(preg_replace('/[^a-z0-9]+/', '_', strtolower(trim($label))), '_');

        return match ($slug) {
            'fruitshootborer', 'fruit_shootborer' => 'fruit_shoot_borer',
            'leafspot'                            => 'leaf_spot',
            default                               => $slug,
        };
    }

    private function mock(UploadedFile $file): array
    {
        // Ang mga class ng bagong model (walang 'healthy' dito para laging may maipakitang peste o sakit)
        $labels = [
            'aphids', 'fruit_shoot_borer', 'whiteflies', 'leafhopper', 'flea_beetle', 'epilachna_beetle',
            'melon_thrips', 'spider_mite', 'tobacco_caterpillar',
            'leaf_spot', 'fruit_rot', 'mosaic_virus', 'phomopsis_blight', 'wilt', 'little_leaf',
            'powdery_mildew', 'bacterial_leaf_spot', 'bacterial_blight',
        ];
        $severities = ['low', 'moderate', 'high'];

        // Para ma-test ang "photo too dark or blurry": maliit na larawan = bagsak sa quality check.
        $size = @getimagesize($file->getRealPath());
        $smallest = $size ? min($size[0], $size[1]) : 0;

        return [
            'quality_ok' => $smallest >= 200,
            'detections' => [[
                'label'      => $labels[array_rand($labels)],
                'confidence' => mt_rand(45, 95) / 100,
                'bbox'       => [100, 100, 200, 200],
            ]],
            'damage_percent' => mt_rand(50, 450) / 10,
            'severity'       => $severities[array_rand($severities)],
        ];
    }
}