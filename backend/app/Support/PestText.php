<?php

namespace App\Support;

use App\Models\Pest;
use App\Models\Recommendation;

/**
 * Salin ng paliwanag ng peste at ng IPM recommendations sa wika ng app.
 *
 * Filipino (fil) ang orihinal na laman ng database (PestSeeder). Ang ibang wika ay nasa
 * lang/{locale}/pest_content.php. Kapag walang salin ang isang bahagi, ang Filipino ang ibinabalik.
 */
final class PestText
{
    public const BASE = 'fil';

    public const LOCALES = ['en', 'fil', 'ceb', 'ilo', 'hil', 'bcl', 'war', 'pam', 'pag'];

    private static array $cache = [];

    private static function content(string $locale): array
    {
        if (! array_key_exists($locale, self::$cache)) {
            $path = lang_path("{$locale}/pest_content.php");
            self::$cache[$locale] = is_file($path) ? require $path : [];
        }

        return self::$cache[$locale];
    }

    private static function locale(): ?string
    {
        $locale = app()->getLocale();

        return $locale !== self::BASE && in_array($locale, self::LOCALES, true) ? $locale : null;
    }

    /** description o symptoms ng peste */
    public static function pest(Pest $pest, string $field): ?string
    {
        $original = $pest->{$field};
        $locale = self::locale();
        if ($original === null || $locale === null) {
            return $original;
        }

        return self::content($locale)['pests'][$pest->name][$field] ?? $original;
    }

    /** Isang field ng recommendation (cultural_control, chemical_option, atbp.) */
    public static function recommendation(Recommendation $rec, string $field): ?string
    {
        $original = $rec->{$field};
        $locale = self::locale();
        $pest = $rec->pest?->name;
        if ($original === null || $locale === null || $pest === null) {
            return $original;
        }

        $content = self::content($locale);
        $text = $content['pests'][$pest] ?? null;
        $sev = $rec->severity;

        $translated = match ($field) {
            'cultural_control' => isset($content['actions'][$sev], $text['cultural'])
                ? $content['actions'][$sev] . ' ' . $text['cultural']
                : null,
            'physical_control' => $text['physical'] ?? null,
            'biological_control' => $text['biological'] ?? null,
            'chemical_option' => $text['chemical'][$sev] ?? ($text !== null ? ($content['chemical'][$sev] ?? null) : null),
            'safety_notes' => $content['safety'] ?? null,
            default => null,
        };

        return $translated ?? $original;
    }
}
