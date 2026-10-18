<?php

namespace Database\Seeders;

use App\Models\Pest;
use App\Models\Recommendation;
use Illuminate\Database\Seeder;

class PestSeeder extends Seeder
{
    public function run(): void
    {
        $pests = [
            [
                'name' => 'healthy', 'local_name' => 'Malusog', 'type' => 'healthy',
                'description' => 'Walang nakitang peste o sakit.',
                'symptoms' => null, 'cultural' => null, 'biological' => null,
            ],
            [
                'name' => 'fruit_shoot_borer', 'local_name' => 'Fruit and shoot borer', 'type' => 'pest',
                'description' => 'Uod na pumapasok sa bunga at dulo ng sanga.',
                'symptoms' => 'Butas sa bunga, may dumi ng uod, nalalantang dulo ng sanga.',
                'cultural' => 'Putulin at sirain (ibaon o sunugin) ang nalantang dulo ng sanga at mga bungang may butas. Anihin nang regular. Mag-crop rotation sa pananim na hindi solanaceous.',
                'biological' => 'Maglagay ng pheromone traps. Gumamit ng neem-based na spray.',
            ],
            [
                'name' => 'aphids', 'local_name' => 'Aphids', 'type' => 'pest',
                'description' => 'Maliliit na insekto na sumisipsip ng katas ng halaman.',
                'symptoms' => 'Kumpol ng maliliit na insekto, kulot at naninilaw na dahon.',
                'cultural' => 'Alisin ang mga dahong may kumpol ng aphids. Iwasan ang sobrang nitrogen na pataba.',
                'biological' => 'Sabon-tubig (insecticidal soap) o neem-based na spray. Protektahan ang ladybug at iba pang natural na kaaway.',
            ],
            [
                'name' => 'whiteflies', 'local_name' => 'Whiteflies', 'type' => 'pest',
                'description' => 'Maliliit na puting langaw sa ilalim ng dahon.',
                'symptoms' => 'Puting langaw na lumilipad kapag ginalaw ang halaman, malagkit na dahon.',
                'cultural' => 'Alisin ang mga damo sa paligid. Tanggalin ang matinding apektadong dahon.',
                'biological' => 'Dilaw na sticky traps. Neem o insecticidal soap sa ilalim ng dahon.',
            ],
            [
                'name' => 'leafhopper', 'local_name' => 'Leafhopper', 'type' => 'pest',
                'description' => 'Insektong tumatalon na sumisipsip ng katas ng dahon.',
                'symptoms' => 'Naninilaw at kumukulot na gilid ng dahon, parang nasunog (hopperburn).',
                'cultural' => 'Panatilihing malinis ang taniman at alisin ang mga damo. Tanggalin ang matinding apektadong dahon.',
                'biological' => 'Neem-based na spray at sticky traps.',
            ],
            [
                'name' => 'flea_beetle', 'local_name' => 'Flea beetle', 'type' => 'pest',
                'description' => 'Maliliit na salagubang na kumakain ng dahon.',
                'symptoms' => 'Maliliit na bilog na butas sa dahon.',
                'cultural' => 'Alisin ang mga damong tinitirhan ng peste. Mag-crop rotation. Takpan ang mga punla kung maaari.',
                'biological' => 'Neem-based na spray.',
            ],
            [
                'name' => 'leaf_spot', 'local_name' => 'Batik sa dahon', 'type' => 'disease',
                'description' => 'Sakit sa dahon na dulot ng fungus o bacteria.',
                'symptoms' => 'Kayumanggi o itim na batik sa dahon na lumalaki at nagdudugtong.',
                'cultural' => 'Alisin at sirain ang may batik na dahon. Iwasang basain ang ibabaw ng dahon kapag nagdidilig. Bigyan ng sapat na pagitan ang mga halaman para umagos ang hangin.',
                'biological' => 'Gumamit ng malusog na punla. Magtanong sa Municipal Agriculture Office kung may magagamit na biological control (hal. Trichoderma).',
            ],
            [
                'name' => 'other_defect', 'local_name' => 'Ibang depekto', 'type' => 'defect',
                'description' => 'Ibang problema gaya ng kulang sa sustansya, nalanta, o nasunog sa araw.',
                'symptoms' => 'Naninilaw o nalantang dahon, deformed na bunga, o mga pinsalang hindi mula sa kilalang peste.',
                'cultural' => 'Suriin ang tubig, pataba, at drainage. Alisin ang apektadong bahagi. Ipasuri sa technician kung paulit-ulit.',
                'biological' => 'Dagdagan ng compost o organikong pataba ayon sa payo ng technician.',
            ],
        ];

        $actions = [
            'low' => 'Maagang yugto: bantayan ang taniman kada 2–3 araw at gawin ang mga hakbang sa ibaba.',
            'moderate' => 'Katamtamang pinsala: gawin agad ang mga hakbang at suriin ang kalapit na halaman.',
            'high' => 'Malubhang pinsala: alisin ang apektadong bahagi at kumonsulta agad sa agricultural technician.',
        ];

        $chemical = [
            'low' => 'Hindi pa kailangan ng kemikal. Unahin ang cultural at biological na paraan.',
            'moderate' => 'Kumonsulta sa Municipal Agriculture Office para sa pestisidyong rehistrado sa FPA at angkop sa problemang ito. Sundin ang label.',
            'high' => 'Kumonsulta sa Municipal Agriculture Office para sa pestisidyong rehistrado sa FPA at angkop sa problemang ito. Sundin ang label.',
        ];

        $safety = 'Magsuot ng guwantes at maskara kapag nag-i-spray. Sundin ang pre-harvest interval sa label. Ang payong ito ay gabay lamang at hindi kapalit ng agricultural technician.';

        foreach ($pests as $p) {
            $pest = Pest::updateOrCreate(
                ['name' => $p['name']],
                [
                    'local_name' => $p['local_name'],
                    'type' => $p['type'],
                    'description' => $p['description'],
                    'symptoms' => $p['symptoms'],
                ]
            );

            if ($p['type'] === 'healthy') {
                continue;
            }

            foreach (['low', 'moderate', 'high'] as $sev) {
                Recommendation::updateOrCreate(
                    ['pest_id' => $pest->id, 'severity' => $sev],
                    [
                        'cultural_control' => $actions[$sev] . ' ' . $p['cultural'],
                        'biological_control' => $p['biological'],
                        'chemical_option' => $chemical[$sev],
                        'safety_notes' => $safety,
                    ]
                );
            }
        }
    }
}