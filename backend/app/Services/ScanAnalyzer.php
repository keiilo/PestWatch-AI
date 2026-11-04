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

        return $response->json();
    }

    private function mock(UploadedFile $file): array
    {
        $labels = ['fruit_shoot_borer', 'aphids', 'whiteflies', 'leafhopper', 'flea_beetle', 'leaf_spot', 'other_defect'];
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