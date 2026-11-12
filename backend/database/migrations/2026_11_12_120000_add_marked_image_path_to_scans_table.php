<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('scans', function (Blueprint $table) {
            // Larawang may marka mula sa AI (balangkas ng dahon at pinsala); wala kapag hindi nasukat
            $table->string('marked_image_path')->nullable()->after('image_path');
        });
    }

    public function down(): void
    {
        Schema::table('scans', function (Blueprint $table) {
            $table->dropColumn('marked_image_path');
        });
    }
};
