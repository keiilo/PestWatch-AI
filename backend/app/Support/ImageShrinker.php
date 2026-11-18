<?php

namespace App\Support;

/**
 * Pinaliliit ang naka-save na larawan (hal. 3 MB na litrato ng phone -> ~200 KB) para
 * mabilis mag-load ang thumbnails sa app. Itinatama rin ang ikot (EXIF orientation).
 * Kapag may error, hinahayaan lang ang orihinal na file.
 */
class ImageShrinker
{
    public static function shrink(string $absolutePath, int $maxSide = 1280, int $quality = 82): void
    {
        try {
            $info = @getimagesize($absolutePath);
            if (! $info) {
                return;
            }

            $img = match ($info[2]) {
                IMAGETYPE_JPEG => @imagecreatefromjpeg($absolutePath),
                IMAGETYPE_PNG  => @imagecreatefrompng($absolutePath),
                default        => false,
            };
            if (! $img) {
                return;
            }

            // Ikot ayon sa EXIF ng camera (mawawala ang EXIF pag-save kaya ilapat na dito)
            if ($info[2] === IMAGETYPE_JPEG && function_exists('exif_read_data')) {
                $orientation = (@exif_read_data($absolutePath) ?: [])['Orientation'] ?? 1;
                $angle = [3 => 180, 6 => -90, 8 => 90][$orientation] ?? 0;
                if ($angle !== 0) {
                    $img = imagerotate($img, $angle, 0);
                }
            }

            $w = imagesx($img);
            $h = imagesy($img);
            $scale = min(1, $maxSide / max($w, $h));
            if ($scale < 1) {
                $img = imagescale($img, (int) round($w * $scale), (int) round($h * $scale), IMG_BICUBIC);
            }

            // Laging JPEG ang laman (pareho pa rin ang pangalan ng file para hindi masira ang path)
            imagejpeg($img, $absolutePath, $quality);
            imagedestroy($img);
        } catch (\Throwable) {
            // Hayaan ang orihinal na larawan
        }
    }
}
