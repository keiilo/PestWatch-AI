<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class ManagerSeeder extends Seeder
{
    /**
     * Gumawa ng isang manager account para sa testing ng user management.
     */
    public function run(): void
    {
        $manager = User::firstOrNew(['email' => 'manager@manager.com']);

        // Hindi fillable ang is_manager, kaya forceFill ang gamit.
        $manager->forceFill([
            'name'       => 'Manager',
            'password'   => 'password',
            'is_manager' => true,
        ])->save();
    }
}
