<?php

namespace Tests\Feature;

use App\Models\Pest;
use App\Support\PestText;
use Database\Seeders\PestSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Ang paliwanag ng peste at IPM ay nasa wika ng app (Accept-Language).
 */
class PestLanguageTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(PestSeeder::class);
    }

    private function aphids(?string $lang)
    {
        $id = Pest::where('name', 'aphids')->value('id');
        // Kusang may "en-us" ang test client, kaya laging itakda (blangko = walang wika)
        $headers = ['Accept-Language' => $lang ?? ''];

        return $this->withHeaders($headers)->getJson("/api/v1/pests/{$id}?include=recommendations")->assertOk();
    }

    public function test_default_is_filipino(): void
    {
        $res = $this->aphids(null);
        $this->assertSame('Maliliit na insekto na sumisipsip ng katas ng halaman.', $res->json('data.description'));
    }

    public function test_english_description_and_recommendations(): void
    {
        $res = $this->aphids('en');
        $this->assertSame('Tiny insects that suck the sap of the plant.', $res->json('data.description'));

        $low = collect($res->json('data.recommendations'))->firstWhere('severity', 'low');
        $this->assertStringStartsWith('Early stage:', $low['cultural_control']);
        $this->assertStringStartsWith('No chemicals needed yet.', $low['chemical_option']);
        $this->assertStringStartsWith('Wear gloves', $low['safety_notes']);
    }

    public function test_unknown_language_falls_back_to_filipino(): void
    {
        $res = $this->aphids('fr-FR');
        $this->assertSame('Maliliit na insekto na sumisipsip ng katas ng halaman.', $res->json('data.description'));
    }

    /** Bawat salin ay may lahat ng peste at field na nasa Filipino (walang nakalimutan) */
    public function test_every_language_file_is_complete(): void
    {
        $pests = Pest::where('name', '!=', 'other_defect')->get();

        foreach (PestText::LOCALES as $locale) {
            if ($locale === PestText::BASE) {
                continue;
            }
            $path = lang_path("{$locale}/pest_content.php");
            $this->assertFileExists($path, $locale);
            $content = require $path;

            foreach (['low', 'moderate', 'high'] as $sev) {
                $this->assertNotEmpty($content['actions'][$sev] ?? null, "{$locale} actions.{$sev}");
                $this->assertNotEmpty($content['chemical'][$sev] ?? null, "{$locale} chemical.{$sev}");
            }
            $this->assertNotEmpty($content['safety'] ?? null, "{$locale} safety");

            foreach ($pests as $pest) {
                $fields = $pest->type === 'healthy'
                    ? ['description']
                    : ['description', 'symptoms', 'cultural', 'biological', 'physical'];
                foreach ($fields as $field) {
                    $this->assertNotEmpty($content['pests'][$pest->name][$field] ?? null, "{$locale} {$pest->name}.{$field}");
                }
            }
        }
    }
}
