<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class ManagerSeeder extends Seeder
{
    /**
     * Gumawa ng isang manager account para sa user management.
     *
     * Sa server (production): MANAGER_EMAIL at MANAGER_PASSWORD sa .env ang gagamitin.
     * Kapag walang MANAGER_PASSWORD sa production, WALANG gagawing account, para hindi
     * magkaroon ng manager na may password na madaling hulaan.
     * Sa laptop (local/testing): "password" ang default para sa pag-test.
     */
    public function run(): void
    {
        $email = config('services.manager.email');
        $password = config('services.manager.password');

        if (! $password) {
            if (app()->environment('production')) {
                $this->command?->warn('Walang MANAGER_PASSWORD sa .env: hindi gumawa ng manager account.');

                return;
            }
            $password = 'password';
        }

        $manager = User::firstOrNew(['email' => $email]);

        // Hindi fillable ang is_manager, kaya forceFill ang gamit.
        $manager->forceFill([
            'name'       => 'Manager',
            'password'   => $password,
            'is_manager' => true,
        ])->save();
    }
}
