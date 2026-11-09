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
        User::updateOrCreate(
            ['email' => 'manager@manager.com'],
            [
                'name'       => 'Manager',
                'password'   => 'password',
                'is_manager' => true,
            ]
        );
    }
}
