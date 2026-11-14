<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Audit trail: sino ang gumawa ng ano, kailan, at mula saang IP
        Schema::create('audit_logs', function (Blueprint $table) {
            $table->id();
            // Nananatili ang log kahit mabura ang user (nagiging null)
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('action', 64)->index();       // hal. auth.login, scan.deleted
            $table->nullableMorphs('subject');           // ang binago (hal. Scan #12)
            $table->json('meta')->nullable();            // dagdag na detalye
            $table->string('ip_address', 45)->nullable();
            $table->string('user_agent', 255)->nullable();
            $table->timestamp('created_at')->useCurrent()->index();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('audit_logs');
    }
};
