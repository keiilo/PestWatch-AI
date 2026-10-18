<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('recommendations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('pest_id')->constrained()->cascadeOnDelete();
            $table->enum('severity', ['low', 'moderate', 'high']);
            $table->text('cultural_control')->nullable();
            $table->text('biological_control')->nullable();
            $table->text('chemical_option')->nullable();
            $table->text('safety_notes')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('recommendations');
    }
};